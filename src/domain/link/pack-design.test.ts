import { describe, expect, it } from "vitest"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import {
  MAX_DESIGN_BYTES,
  MAX_INSTALL_PAYLOAD_LENGTH,
} from "@/domain/link/limits"
import { packDesign } from "@/domain/link/pack-design"
import { noise } from "@/domain/link/test-noise"
import { unpackDesign } from "@/domain/link/unpack-design"
import { findTestCatalog, testCatalog } from "@/domain/test-catalog"

const unedited = createDesign(testCatalog, "nova", "Acme")
const edited: DesignSystem = {
  ...unedited,
  tokens: {
    shared: { radius: "1rem", "font-sans": "Inter" },
    light: { primary: "oklch(0.6 0.2 250)", ring: "oklch(0.7 0.1 250)" },
    dark: { background: "oklch(0.1 0 0)" },
  },
  rules: { "cn-button-size-default": "h-11 gap-2 px-6", "cn-card": "" },
}

function pack(design: DesignSystem) {
  const result = packDesign(design)
  if (!result.ok) throw new Error(result.error.message)
  return result.value
}

function reverseKeys<T extends object>(value: T): T {
  const entries = Object.entries(value).reverse()
  return Object.fromEntries(
    entries.map(([key, item]) => [
      key,
      typeof item === "object" && item !== null ? reverseKeys(item) : item,
    ])
  ) as T
}

describe("packDesign", () => {
  it.each<[string, DesignSystem]>([
    ["an unedited design", unedited],
    ["an edited design", edited],
    ["a name in other scripts", { ...unedited, name: 'تصميم 設計 🎨 "é"' }],
    ["half of an emoji in the name", { ...unedited, name: "\ud83c" }],
  ])("round-trips %s", (_case, design) => {
    const { payload } = pack(design)

    expect(unpackDesign(payload, findTestCatalog)).toEqual({
      ok: true,
      value: design,
    })
  })

  it("uses only characters that are safe in a URL", () => {
    const payloads = Array.from(
      { length: 50 },
      (_, seed) => pack({ ...edited, name: noise(40, seed) }).payload
    )

    expect(payloads.join("")).toMatch(/^[A-Za-z0-9_-]+$/)
  })

  it("gives equal designs equal links, whatever the key order", () => {
    const reordered = reverseKeys(edited)

    expect(JSON.stringify(reordered)).not.toBe(JSON.stringify(edited))
    expect(pack(reordered)).toEqual(pack(edited))
  })

  it("says when a design is too long for an install command", () => {
    const fits = new Set<boolean>()

    for (let length = 6400; length < 6900; length += 5) {
      const design = { ...edited, name: noise(length) }
      const { payload, fitsInstallCommand } = pack(design)

      expect(fitsInstallCommand).toBe(
        payload.length <= MAX_INSTALL_PAYLOAD_LENGTH
      )
      expect(unpackDesign(payload, findTestCatalog)).toEqual({
        ok: true,
        value: design,
      })
      fits.add(fitsInstallCommand)
    }

    // The loop went past the limit.
    expect(fits).toEqual(new Set([true, false]))
  })

  it("packs the largest design allowed, even if it barely compresses", () => {
    const emptyName = JSON.stringify({ ...edited, name: "" }).length
    const largest = { ...edited, name: noise(MAX_DESIGN_BYTES - emptyName) }

    const { payload } = pack(largest)

    expect(unpackDesign(payload, findTestCatalog).ok).toBe(true)
    expect(packDesign({ ...largest, name: `${largest.name}x` })).toMatchObject({
      ok: false,
      error: { code: "too-large" },
    })
  })
})
