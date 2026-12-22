import { describe, expect, it } from "vitest"
import type { Catalog, FontTokenId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { SAME_AS_BODY } from "@/domain/font-choice"
import { testCatalog } from "@/domain/test-catalog"
import { themeFonts } from "@/domain/theme-fonts"

const LORA = "Lora, serif"

describe("themeFonts", () => {
  it("leaves the project its own fonts when the design changes none", () => {
    expect(themeFonts(withFonts({}), testCatalog, "changed")).toEqual({
      variables: {},
      fonts: [],
    })
  })

  it("has only the changed fonts", () => {
    const design = withFonts({ "font-heading": LORA })

    const { variables, fonts } = themeFonts(design, testCatalog, "changed")

    expect(variables).toEqual({ "font-heading": LORA })
    expect(idsOf(fonts)).toEqual(["lora"])
  })

  // In a Next.js project, var(--font-sans) stays the project's own font.
  it("names the body font for a heading that follows it", () => {
    const design = withFonts({ "font-sans": LORA })

    const { variables, fonts } = themeFonts(design, testCatalog, "changed")

    expect(variables).toEqual({ "font-heading": LORA, "font-sans": LORA })
    expect(idsOf(fonts)).toEqual(["lora"])
  })

  it("lets a heading follow the project's body font if that stays", () => {
    const [nova] = testCatalog.styles
    const catalog: Catalog = {
      ...testCatalog,
      styles: [
        {
          ...nova!,
          tokens: {
            ...nova!.tokens,
            shared: { ...nova!.tokens.shared, "font-heading": LORA },
          },
        },
      ],
    }
    const design = withFonts({ "font-heading": SAME_AS_BODY })

    expect(themeFonts(design, catalog, "changed")).toEqual({
      variables: { "font-heading": SAME_AS_BODY },
      fonts: [],
    })
  })

  it("brings a starting font that a changed variable names", () => {
    const design = withFonts({ "font-heading": "Geist", "font-sans": LORA })

    const { fonts } = themeFonts(design, testCatalog, "changed")

    expect(idsOf(fonts)).toEqual(["geist", "lora"])
  })

  it("has every font for a project that was made with another style", () => {
    const { variables, fonts } = themeFonts(withFonts({}), testCatalog, "all")

    expect(variables).toEqual({
      "font-heading": "Geist",
      "font-sans": "Geist",
      "font-mono": "Geist Mono",
    })
    // The test catalog has no Geist Mono to install.
    expect(idsOf(fonts)).toEqual(["geist"])
  })

  it("keeps a font that is not in the catalog, but has no package for it", () => {
    const design = withFonts({ "font-mono": "Menlo" })

    expect(themeFonts(design, testCatalog, "changed")).toEqual({
      variables: { "font-mono": "Menlo" },
      fonts: [],
    })
  })
})

function withFonts(shared: Partial<Record<FontTokenId, string>>): DesignSystem {
  const unedited = createDesign(testCatalog, "nova", "Test")
  return { ...unedited, tokens: { shared, light: {}, dark: {} } }
}

function idsOf(fonts: ReadonlyArray<{ readonly id: string }>): Array<string> {
  return fonts.map(({ id }) => id)
}
