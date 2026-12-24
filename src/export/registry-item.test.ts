import { registryItemSchema } from "shadcn/schema"
import { describe, expect, it } from "vitest"
import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import type { ThemeTokens } from "@/domain/catalog"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { resolveDesign } from "@/domain/resolve-design"
import type { CompiledDesignSystem } from "@/export/exporter.server"
import { createRegistryItemExporter } from "@/export/registry-item.server"

const design = createDesign(currentCatalog, "nova", "Acme UI")
const tokens: ThemeTokens = resolveDesign(design, currentCatalog).tokens
const [lora] = currentCatalog.fonts.filter(({ id }) => id === "lora")
const compiled: CompiledDesignSystem = {
  design,
  catalog: currentCatalog,
  tokens,
  fonts: { variables: {}, fonts: [], setsTextFont: false },
  iconLibrary: "lucide",
  components: [
    { id: "button", source: "// button" },
    { id: "card", source: "// card" },
  ],
  dependencies: ["cn"],
}
const exporter = createRegistryItemExporter("https://example.com")
const item = await exporter.export(compiled)

describe("registryItemExporter", () => {
  it("makes an item that shadcn's own schema accepts unchanged", () => {
    expect(registryItemSchema.parse(item)).toEqual(item)
  })

  it("has a file for each component and the packages they need", () => {
    expect(item).toMatchObject({
      title: "Acme UI",
      dependencies: ["cn"],
      files: [
        { path: "registry/ui/button.tsx", content: "// button" },
        { path: "registry/ui/card.tsx", content: "// card" },
      ],
    })
  })

  // For other types, the CLI keeps the values that the project already has.
  it("is a style, so that its variables replace the project's", () => {
    expect(item.type).toBe("registry:style")
  })

  it("has every colour for both modes, and the radius once", () => {
    expect(item.cssVars?.light).toEqual({
      ...tokens.light,
      radius: tokens.shared.radius,
    })
    expect(item.cssVars?.dark).toEqual(tokens.dark)
    expect(Object.keys(item.cssVars?.dark ?? {})).toHaveLength(
      COLOR_TOKEN_IDS.length
    )
  })

  it("has every other shared variable, but no font that did not change", () => {
    const { radius, ...others } = tokens.shared
    const withoutFonts = Object.entries(others).filter(
      ([id]) => !id.startsWith("font-")
    )
    expect(radius).toBeTruthy()
    expect(item.cssVars?.theme).toEqual(Object.fromEntries(withoutFonts))
    expect(item.registryDependencies).toEqual([])
  })

  it("has the address of a changed font, and the variables that share it", async () => {
    const { value } = lora!
    const { registryDependencies, cssVars } = await exporter.export({
      ...compiled,
      fonts: {
        variables: { "font-heading": value, "font-sans": value },
        fonts: [lora!],
        setsTextFont: false,
      },
    })

    expect(registryDependencies).toEqual([
      `https://example.com/r/fonts/${currentCatalog.version}/font-sans/lora`,
    ])
    expect(cssVars?.theme).toMatchObject({ "font-heading": "var(--font-sans)" })
    expect(cssVars?.theme).not.toHaveProperty("font-sans")
  })

  it("sets the font of the project's text only when it has to", async () => {
    const moved = await exporter.export({
      ...compiled,
      fonts: { ...compiled.fonts, setsTextFont: true },
    })

    expect(moved.css).toEqual({ html: { "@apply font-sans": {} } })
    expect(registryItemSchema.parse(moved)).toEqual(moved)
    expect(item).not.toHaveProperty("css")
  })
})
