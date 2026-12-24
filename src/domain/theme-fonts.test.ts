import { describe, expect, it } from "vitest"
import type { Catalog, FontTokenId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { SAME_AS_BODY } from "@/domain/font-choice"
import { testCatalog } from "@/domain/test-catalog"
import { themeFonts } from "@/domain/theme-fonts"
import type { FontSelection } from "@/domain/theme-fonts"

const LORA = "Lora, serif"

describe("themeFonts", () => {
  it("leaves the project its own fonts when the design changes none", () => {
    expect(themeFonts(withFonts({}), testCatalog, "changed")).toEqual({
      variables: {},
      fonts: [],
      setsTextFont: false,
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
      setsTextFont: false,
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
      setsTextFont: false,
    })
  })

  // It can be one whose text has the font for code.
  it("sets the font of the text in a project of another style", () => {
    expect(themeFonts(withFonts({}), testCatalog, "all")).toHaveProperty(
      "setsTextFont",
      true
    )
  })
})

// The text of a Lyra project has `font-mono`. Here it has `font-sans`, as in the
// other styles.
describe("themeFonts, for a style with a mono font", () => {
  const CODE = "Fira Code"
  const fontsOf = (
    shared: Partial<Record<FontTokenId, string>>,
    selection: FontSelection = "changed"
  ) => themeFonts(withFonts(shared, "lyra"), testCatalog, selection)

  it("changes nothing when the design changes no font", () => {
    expect(fontsOf({})).toEqual({
      variables: {},
      fonts: [],
      setsTextFont: false,
    })
  })

  it("leaves text and code alone when only the heading changes", () => {
    expect(fontsOf({ "font-heading": LORA })).toMatchObject({
      variables: { "font-heading": LORA },
      setsTextFont: false,
    })
  })

  it("moves the text to a new body font, and leaves the code alone", () => {
    const { variables, fonts, setsTextFont } = fontsOf({ "font-sans": LORA })

    expect(variables).toEqual({ "font-heading": LORA, "font-sans": LORA })
    expect(idsOf(fonts)).toEqual(["lora"])
    expect(setsTextFont).toBe(true)
  })

  it("keeps the font of text and headings when only the code changes", () => {
    const { variables, fonts, setsTextFont } = fontsOf({ "font-mono": LORA })

    expect(variables).toEqual({
      "font-heading": CODE,
      "font-sans": CODE,
      "font-mono": LORA,
    })
    expect(idsOf(fonts)).toEqual(["fira-code", "lora"])
    expect(setsTextFont).toBe(true)
  })

  it("has every font for a project that was made with another style", () => {
    const { variables, fonts, setsTextFont } = fontsOf({}, "all")

    expect(variables).toEqual({
      "font-heading": CODE,
      "font-sans": CODE,
      "font-mono": CODE,
    })
    expect(idsOf(fonts)).toEqual(["fira-code"])
    expect(setsTextFont).toBe(true)
  })
})

function withFonts(
  shared: Partial<Record<FontTokenId, string>>,
  styleId = "nova"
): DesignSystem {
  const unedited = createDesign(testCatalog, styleId, "Test")
  return { ...unedited, tokens: { shared, light: {}, dark: {} } }
}

function idsOf(fonts: ReadonlyArray<{ readonly id: string }>): Array<string> {
  return fonts.map(({ id }) => id)
}
