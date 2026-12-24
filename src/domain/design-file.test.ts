import { strToU8, zipSync } from "fflate"
import { describe, expect, it } from "vitest"
import { createDesign } from "@/domain/create-design"
import {
  MAX_DESIGN_FILE_BYTES,
  readDesignFile,
  writeDesignFile,
} from "@/domain/design-file"
import type { DesignSystem } from "@/domain/design-schema"
import { figmaTokens } from "@/domain/figma-tokens"
import { MAX_DESIGN_BYTES } from "@/domain/link/limits"
import { packDesign } from "@/domain/link/pack-design"
import { noise } from "@/domain/link/test-noise"
import { unpackDesign } from "@/domain/link/unpack-design"
import { findTestCatalog, testCatalog } from "@/domain/test-catalog"

const unedited = createDesign(testCatalog, "nova", "Acme")
const edited: DesignSystem = {
  ...unedited,
  tokens: {
    shared: { radius: "1rem", "font-sans": "Lora, serif" },
    light: { primary: "oklch(0.6 0.2 250)" },
    dark: { primary: "oklch(0.8 0.1 250)" },
  },
  rules: { "cn-card": "rounded-none py-8", "cn-button": "" },
}

const read = (bytes: Uint8Array) => readDesignFile(bytes, findTestCatalog)
const readText = (text: string) => read(strToU8(text))

describe("a design file", () => {
  it.each([
    ["an unedited design", unedited],
    ["a design with edits", edited],
    ["a name in other letters", { ...edited, name: "Größe & 設計 (2)" }],
  ])("gives back %s", (_case, design) => {
    expect(readText(writeDesignFile(design))).toEqual({
      ok: true,
      value: design,
    })
  })

  it("is easy to read and to compare", () => {
    const lines = writeDesignFile(edited).split("\n")

    expect(lines).toContain(`  "name": "Acme",`)
    expect(lines).toContain(`      "primary": "oklch(0.6 0.2 250)"`)
    expect(lines.at(-1)).toBe("")
  })

  it("still opens after an editor on Windows saved it", () => {
    const text = `\uFEFF${writeDesignFile(edited).replaceAll("\n", "\r\n")}`

    expect(readText(text)).toEqual({ ok: true, value: edited })
  })

  it("cleans values up as a link does", () => {
    const design: DesignSystem = {
      ...unedited,
      name: "  Acme   UI ",
      tokens: {
        shared: { radius: "16px", "shadow-md": "0 1px 2px #f00" },
        light: { primary: "#ff0000" },
        // The value of the starting style is not an edit.
        dark: { primary: "oklch(0.922 0 0)" },
      },
    }
    const packed = packDesign(design)
    if (!packed.ok) throw new Error(packed.error.message)
    const fromLink = unpackDesign(packed.value.payload, findTestCatalog)

    expect(readText(writeDesignFile(design))).toEqual(fromLink)
    expect(fromLink).toMatchObject({
      ok: true,
      value: {
        name: "Acme UI",
        tokens: { shared: { radius: "1rem" }, dark: {} },
      },
    })
  })
})

describe("a file that is not a design says which one is", () => {
  const zip = zipSync({ "design-system.json": strToU8("{}") })
  const [light, dark] = figmaTokens(edited, testCatalog).files

  it.each([
    ["the zip itself", zip, "This is a zip. Unpack it"],
    [
      "a zip that is larger than a design",
      new Uint8Array(MAX_DESIGN_FILE_BYTES + 1).fill(0).map((_, i) => zip[i]!),
      "This is a zip. Unpack it",
    ],
    ["the light tokens", strToU8(light!.content), "the theme for Figma"],
    ["the dark tokens", strToU8(dark!.content), "the theme for Figma"],
    ["another JSON file", strToU8(`{"name":"acme"}`), "not a design"],
    ["a list", strToU8("[]"), "not a design"],
    ["null", strToU8("null"), "not a design"],
    ["CSS", strToU8(":root { --radius: 1rem }"), "not a design"],
    ["an empty file", new Uint8Array(), "not a design"],
    ["a picture", Uint8Array.of(0xff, 0xd8, 0xff, 0xe0), "not a design"],
    [
      "half a design",
      strToU8(writeDesignFile(edited).slice(0, -20)),
      "or the file is damaged",
    ],
    [
      "brackets that are too deep to go through",
      strToU8("[".repeat(200_000) + "]".repeat(200_000)),
      "not a design",
    ],
  ])("%s", (_case, bytes, message) => {
    const result = read(bytes)

    expect(result).toEqual({
      ok: false,
      error: { code: "wrong-file", message: expect.stringContaining(message) },
    })
    expect(result).toMatchObject({
      error: { message: expect.stringContaining("design-system.json") },
    })
  })
})

describe("a design file stops at a size limit", () => {
  const withNoise = (length: number): DesignSystem => ({
    ...unedited,
    rules: { "cn-card": noise(length) },
  })
  const longest = MAX_DESIGN_BYTES - JSON.stringify(withNoise(0)).length
  const tooLarge = { ok: false, error: { code: "too-large" } }

  it("which is that of a link", () => {
    const largest = withNoise(longest)
    const larger = withNoise(longest + 1)

    expect(packDesign(largest).ok).toBe(true)
    expect(readText(writeDesignFile(largest))).toEqual({
      ok: true,
      value: largest,
    })
    expect(packDesign(larger)).toMatchObject(tooLarge)
    expect(readText(writeDesignFile(larger))).toMatchObject(tooLarge)
  })

  it("with room for spaces, but not for any number of them", () => {
    const padded = (size: number) => writeDesignFile(edited).padEnd(size)

    expect(readText(padded(MAX_DESIGN_FILE_BYTES)).ok).toBe(true)
    expect(readText(padded(MAX_DESIGN_FILE_BYTES + 1))).toMatchObject(tooLarge)
  })
})

it.each([
  ["schemaVersion", 2, "unsupported-schema-version"],
  ["catalogVersion", "2031-01", "unknown-catalog-version"],
  ["style", "nope", "unknown-style"],
  ["rules", { "cn-nope": "h-8" }, "unknown-rule"],
  ["extra", 1, "unknown-field"],
])("a file with another %s is refused as a link is", (key, value, code) => {
  const design = { ...edited, [key]: value }
  const packed = packDesign(design)
  if (!packed.ok) throw new Error(packed.error.message)

  const result = readText(writeDesignFile(design))

  expect(result).toMatchObject({ ok: false, error: { code } })
  expect(result).toEqual(unpackDesign(packed.value.payload, findTestCatalog))
})
