import { registryItemSchema } from "shadcn/schema"
import { describe, expect, it } from "vitest"
import { currentCatalog } from "@/catalog"
import type { CatalogFont, FontTokenId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { SAME_AS_BODY } from "@/domain/font-choice"
import { themeFonts } from "@/domain/theme-fonts"
import { fontItem, planFonts } from "@/export/font-item.server"

const lora = findFont("lora")
const geist = findFont("geist")
const geistMono = findFont("geist-mono")

describe("planFonts", () => {
  it("has nothing for a design that changes no font", () => {
    expect(plan({})).toEqual({ uses: [], variables: {} })
  })

  it("installs a font for each variable that has its own", () => {
    const serif = findFont("instrument-serif")
    const mono = findFont("jetbrains-mono")

    expect(
      plan({
        "font-heading": serif.value,
        "font-sans": lora.value,
        "font-mono": mono.value,
      })
    ).toEqual({
      uses: [
        { token: "font-sans", font: lora },
        { token: "font-heading", font: serif },
        { token: "font-mono", font: mono },
      ],
      variables: {},
    })
  })

  it("installs a font once when a heading has the body's", () => {
    const planned = {
      uses: [{ token: "font-sans", font: lora }],
      variables: { "font-heading": "var(--font-sans)" },
    }

    expect(plan({ "font-sans": lora.value })).toEqual(planned)
    expect(
      plan({ "font-sans": lora.value, "font-heading": lora.value })
    ).toEqual(planned)
  })

  // The CLI would skip them in a Next.js project that already loads them.
  it("gives Geist and Geist Mono the names they have in Next.js", () => {
    expect(
      plan({ "font-sans": SAME_AS_BODY, "font-mono": geistMono.value }).uses
    ).toEqual([{ token: "font-mono", font: geistMono }])

    const { uses, variables } = plan({ "font-mono": geistMono.value }, "all")
    expect(uses.map(({ font }) => font)).toEqual([geist, geistMono])
    expect(variables).toEqual({
      "font-sans": "var(--font-geist-sans)",
      "font-heading": "var(--font-geist-sans)",
      "font-mono": "var(--font-geist-mono)",
    })
  })

  // Every Lyra project has it for code. The CLI would declare it twice there.
  it("gives a mono font for text a name of its own", () => {
    const jetBrains = findFont("jetbrains-mono")

    expect(plan({ "font-sans": jetBrains.value })).toEqual({
      uses: [{ token: "font-sans", font: jetBrains }],
      variables: {
        "font-sans": "var(--font-jetbrains-mono)",
        "font-heading": "var(--font-jetbrains-mono)",
      },
    })
  })

  it("writes a font that is not in the catalog as it is", () => {
    const { uses, variables } = plan({}, "all")

    expect(uses).toEqual([{ token: "font-sans", font: geist }])
    expect(variables["font-mono"]).toMatch(/^ui-monospace, /)
  })
})

describe("fontItem", () => {
  it.each(currentCatalog.fonts)(
    "makes an item that shadcn's own schema accepts unchanged: $label",
    (font) => {
      const item = fontItem({ token: "font-sans", font })
      expect(registryItemSchema.parse(item)).toEqual(item)
    }
  )

  it("has what a Next.js project and every other one need", () => {
    expect(fontItem({ token: "font-heading", font: lora })).toMatchObject({
      type: "registry:font",
      font: {
        family: "'Lora Variable', serif",
        dependency: "@fontsource-variable/lora",
        import: "Lora",
        variable: "--font-heading",
      },
    })
  })

  // Next.js does not build without them.
  it("names the weights of a font that is not variable", () => {
    const serif = findFont("instrument-serif")
    expect(fontItem({ token: "font-heading", font: serif })).toMatchObject({
      font: { weight: ["400"] },
    })
    expect(fontItem({ token: "font-sans", font: lora })).not.toHaveProperty(
      "font.weight"
    )
  })

  it("gives only code the font for code", () => {
    const font = findFont("jetbrains-mono")
    expect(fontItem({ token: "font-mono", font })).toHaveProperty(
      "font.selector",
      "code, kbd, pre, samp"
    )
    expect(fontItem({ token: "font-sans", font })).not.toHaveProperty(
      "font.selector"
    )
  })
})

function plan(
  shared: Partial<Record<FontTokenId, string>>,
  selection: "changed" | "all" = "changed"
) {
  const design = {
    ...createDesign(currentCatalog, "nova", "Test"),
    tokens: { shared, light: {}, dark: {} },
  }
  return planFonts(themeFonts(design, currentCatalog, selection))
}

function findFont(id: string): CatalogFont {
  const font = currentCatalog.fonts.find((candidate) => candidate.id === id)
  if (!font) throw new Error(`The catalog has no font ${id}.`)
  return font
}
