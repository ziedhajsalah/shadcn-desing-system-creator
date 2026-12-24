import postcss from "postcss"
import { describe, expect, it } from "vitest"
import { SHARED_TOKEN_IDS } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { resolveDesign } from "@/domain/resolve-design"
import { testCatalog } from "@/domain/test-catalog"
import { fontImports, themeCss } from "@/domain/theme-css"

const unedited = createDesign(testCatalog, "nova", "Test")
const design: DesignSystem = {
  ...unedited,
  tokens: {
    shared: { radius: "1rem", "shadow-md": "4px 4px 0 0 red" },
    light: { primary: "red" },
    dark: { ring: "blue" },
  },
  rules: { "cn-card": "p-9" },
}
const { shared, light, dark } = resolveDesign(design, testCatalog).tokens

describe("themeCss", () => {
  const blocks = readBlocks(themeCss(design, testCatalog, "changed").css)

  it("has a block for light, for dark and for Tailwind, in this order", () => {
    expect([...blocks.keys()]).toEqual([":root", ".dark", "@theme inline"])
  })

  // `:root` and `.dark` are equally strong, and these come after the project's.
  // A colour that only the new `:root` had would show in dark too.
  it("has every colour for light and for dark, not only the changed ones", () => {
    expect(blocks.get(":root")).toEqual({ ...light, radius: "1rem" })
    expect(blocks.get(".dark")).toEqual(dark)
  })

  it("has every other variable except the fonts that did not change", () => {
    const others = SHARED_TOKEN_IDS.filter(
      (id) => id !== "radius" && !id.startsWith("font-")
    )
    expect(blocks.get("@theme inline")).toEqual(
      Object.fromEntries(others.map((id) => [id, shared[id]]))
    )
  })

  it("names a changed font, and says which package it needs", () => {
    const { css, fonts } = themeCss(
      {
        ...unedited,
        tokens: { ...unedited.tokens, shared: { "font-mono": "Lora, serif" } },
      },
      testCatalog,
      "changed"
    )

    expect(readBlocks(css).get("@theme inline")).toMatchObject({
      "font-mono": "Lora, serif",
    })
    expect(fontImports(fonts)).toBe(`@import "@fontsource-variable/lora";\n`)
  })

  it("sets the font of the text where a project has another one", () => {
    const lyra = createDesign(testCatalog, "lyra", "Test")
    const edited: DesignSystem = {
      ...lyra,
      tokens: { ...lyra.tokens, shared: { "font-sans": "Lora, serif" } },
    }

    // In no layer, where it wins over the project's own rule and over a class.
    expect(themeCss(edited, testCatalog, "changed").css).toContain(
      "}\n\nhtml {\n  @apply font-sans;\n}\n\n/* End of the theme */"
    )
    expect(themeCss(lyra, testCatalog, "changed").css).not.toContain("html")
  })

  // A link can hold any name.
  it("does not have the name of the design in it", () => {
    const name = "*/ body { display: none } /*"

    expect(themeCss({ ...design, name }, testCatalog, "changed")).toEqual(
      themeCss(design, testCatalog, "changed")
    )
  })
})

describe("fontImports", () => {
  it("has a line for each font", () => {
    expect(fontImports(testCatalog.fonts)).toBe(
      `@import "@fontsource-variable/geist";\n` +
        `@import "@fontsource-variable/lora";\n` +
        `@import "@fontsource-variable/fira-code";\n`
    )
  })

  it("is empty without fonts", () => {
    expect(fontImports([])).toBe("")
  })
})

/** The variables of each block at the top level, in order. */
function readBlocks(css: string): Map<string, Record<string, string>> {
  const blocks = new Map<string, Record<string, string>>()
  postcss.parse(css).each((node) => {
    if (node.type === "comment") return
    if (node.type === "decl") throw new Error(`Not in a block: ${node.prop}`)
    const variables: Record<string, string> = {}
    node.each((child) => {
      if (child.type === "decl") variables[child.prop.slice(2)] = child.value
    })
    const name =
      node.type === "rule" ? node.selector : `@${node.name} ${node.params}`
    blocks.set(name, variables)
  })
  return blocks
}
