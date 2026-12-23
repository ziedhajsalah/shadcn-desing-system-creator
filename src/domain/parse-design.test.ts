import { describe, expect, it } from "vitest"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { parseDesign } from "@/domain/parse-design"
import { findTestCatalog, testCatalog } from "@/domain/test-catalog"

const unedited = createDesign(testCatalog, "nova", "Acme")
const edited: DesignSystem = {
  ...unedited,
  tokens: {
    shared: { radius: "1rem", "font-sans": "Lora, serif" },
    light: { primary: "oklch(0.6 0.2 250)" },
    dark: { background: "oklch(0.1 0 0)" },
  },
  rules: { "cn-button-size-default": "h-11 gap-2 px-6", "cn-card": "" },
}

function parse(input: unknown) {
  return parseDesign(input, findTestCatalog)
}

function errorOf(input: unknown) {
  const result = parse(input)
  if (result.ok) throw new Error("Expected the design to be rejected.")
  return result.error
}

describe("parseDesign accepts", () => {
  it("an unedited design", () => {
    expect(parse(unedited)).toEqual({ ok: true, value: unedited })
  })

  it("an edited design, without adding a light or dark value", () => {
    expect(parse(edited)).toEqual({ ok: true, value: edited })
  })
})

describe("parseDesign drops values equal to the starting value", () => {
  it("and keeps the same variable in the other mode", () => {
    const result = parse({
      ...unedited,
      tokens: {
        shared: { radius: "0.625rem" },
        light: { primary: "oklch(0.205 0 0)" },
        dark: { primary: "oklch(0.205 0 0)" },
      },
      rules: { "cn-card": "rounded-xl py-4" },
    })

    expect(result).toEqual({
      ok: true,
      value: {
        ...unedited,
        tokens: {
          shared: {},
          light: {},
          dark: { primary: "oklch(0.205 0 0)" },
        },
      },
    })
  })
})

describe("parseDesign rejects", () => {
  const { name: _name, ...withoutName } = unedited
  const { schemaVersion: _version, ...withoutSchemaVersion } = unedited
  const withTokens = (tokens: object) => ({
    ...unedited,
    tokens: { ...unedited.tokens, ...tokens },
  })
  /** An object literal would set the prototype instead of adding a key. */
  const protoKey: unknown = JSON.parse('{ "__proto__": "x" }')

  it.each([
    ["nothing", undefined, "invalid-shape", "not a design"],
    ["null", null, "invalid-shape", "not a design"],
    ["text", "nova", "invalid-shape", "not a design"],
    ["a list", [unedited], "invalid-shape", "not a design"],
    ["a missing field", withoutName, "invalid-shape", '"name"'],
    [
      "a value of the wrong type",
      withTokens({ light: { primary: 1 } }),
      "invalid-shape",
      '"tokens.light.primary"',
    ],
    [
      "a list in place of rules",
      { ...unedited, rules: ["cn-card"] },
      "invalid-shape",
      '"rules"',
    ],
    [
      "a missing format version",
      withoutSchemaVersion,
      "unsupported-schema-version",
      "format 1",
    ],
    [
      "a newer format, even with new fields",
      { ...unedited, motion: {}, schemaVersion: 2 },
      "unsupported-schema-version",
      "format 1",
    ],
    ["an extra field", { ...unedited, admin: true }, "unknown-field", "admin"],
    [
      "an extra group of variables",
      withTokens({ sepia: {} }),
      "unknown-field",
      "sepia",
    ],
    [
      "an unknown shared variable",
      withTokens({ shared: { "shadow-2xl": "none" } }),
      "unknown-variable",
      'shared theme variable "shadow-2xl"',
    ],
    [
      "a shared variable used as a colour",
      withTokens({ dark: { radius: "1rem" } }),
      "unknown-variable",
      'dark theme variable "radius"',
    ],
    [
      "a rule the style does not have",
      { ...unedited, rules: { "cn-accordion": "p-4" } },
      "unknown-rule",
      '"cn-accordion"',
    ],
    [
      "a rule without the cn- prefix",
      { ...unedited, rules: { constructor: "p-4" } },
      "unknown-rule",
      '"constructor"',
    ],
    [
      "an unknown style",
      { ...unedited, style: "luma" },
      "unknown-style",
      '"luma"',
    ],
    [
      "an unknown catalog version",
      { ...unedited, catalogVersion: "test-0" },
      "unknown-catalog-version",
      '"test-0"',
    ],
    [
      "a __proto__ field",
      JSON.parse(`{ "__proto__": {}, ${JSON.stringify(unedited).slice(1)}`),
      "unknown-field",
      "__proto__",
    ],
    [
      "a variable called __proto__",
      withTokens({ light: protoKey }),
      "unknown-variable",
      "__proto__",
    ],
    [
      "a rule called __proto__",
      { ...unedited, rules: protoKey },
      "unknown-rule",
      "__proto__",
    ],
  ])("%s", (_case, input, code, text) => {
    const error = errorOf(input)

    expect(error.code).toBe(code)
    expect(error.message).toContain(text)
  })

  it("a version that a lookup table answers with something else", () => {
    const catalogs = { [testCatalog.version]: testCatalog }
    const input = { ...unedited, catalogVersion: "constructor" }

    const result = parseDesign(input, (version) => catalogs[version])

    expect(result).toMatchObject({
      ok: false,
      error: { code: "unknown-catalog-version" },
    })
  })

  it("huge names without repeating all of them in the message", () => {
    const rules = { [`cn-${"x\n".repeat(50_000)}`]: "p-4" }

    const { message } = errorOf({ ...unedited, rules })

    expect(message.length).toBeLessThan(200)
    expect(message).not.toContain("\n")
  })
})
