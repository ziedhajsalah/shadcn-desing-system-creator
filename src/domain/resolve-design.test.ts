import { describe, expect, it } from "vitest"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { resolveDesign } from "@/domain/resolve-design"
import { startingStyle } from "@/domain/starting-style"
import { testCatalog } from "@/domain/test-catalog"

const unedited = createDesign(testCatalog, "vega", "Acme")
const vega = startingStyle(unedited, testCatalog)

describe("resolveDesign", () => {
  it("gives the starting style for an unedited design", () => {
    expect(resolveDesign(unedited, testCatalog)).toEqual({
      catalogVersion: "test-1",
      tokens: vega.tokens,
      rules: vega.rules,
      iconLibrary: vega.iconLibrary,
    })
  })

  it("applies each edit and leaves everything else alone", () => {
    const design: DesignSystem = {
      ...unedited,
      tokens: {
        shared: { radius: "1rem" },
        light: { primary: "red" },
        dark: { ring: "blue" },
      },
      rules: { "cn-button-size-default": "h-11 gap-2 px-6" },
    }

    expect(resolveDesign(design, testCatalog)).toEqual({
      catalogVersion: "test-1",
      tokens: {
        shared: { ...vega.tokens.shared, radius: "1rem" },
        light: { ...vega.tokens.light, primary: "red" },
        dark: { ...vega.tokens.dark, ring: "blue" },
      },
      rules: { ...vega.rules, "cn-button-size-default": "h-11 gap-2 px-6" },
      iconLibrary: vega.iconLibrary,
    })
  })

  it("keeps an empty class list, which removes every class of a rule", () => {
    const design: DesignSystem = { ...unedited, rules: { "cn-card": "" } }

    expect(resolveDesign(design, testCatalog).rules["cn-card"]).toBe("")
  })

  it("treats an edit set to undefined as no edit", () => {
    const design: DesignSystem = {
      ...unedited,
      rules: { "cn-card": undefined },
    }

    expect(resolveDesign(design, testCatalog).rules).toEqual(vega.rules)
  })

  it("does not change the catalog", () => {
    const before = structuredClone(testCatalog)
    const design: DesignSystem = { ...unedited, rules: { "cn-card": "p-9" } }

    resolveDesign(design, testCatalog)

    expect(testCatalog).toEqual(before)
  })

  it("throws for a design made with another catalog", () => {
    const design = { ...unedited, catalogVersion: "test-0" }

    expect(() => resolveDesign(design, testCatalog)).toThrow(/test-0/)
  })
})
