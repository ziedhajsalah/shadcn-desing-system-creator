import { registryItemSchema } from "shadcn/schema"
import { describe, expect, it } from "vitest"
import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import type { ThemeTokens } from "@/domain/catalog"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { resolveDesign } from "@/domain/resolve-design"
import { registryItemExporter } from "@/export/registry-item.server"

const tokens: ThemeTokens = resolveDesign(
  createDesign(currentCatalog, "nova", "Test"),
  currentCatalog
).tokens
const item = await registryItemExporter.export({
  name: "Acme UI",
  tokens,
  components: [
    { id: "button", source: "// button" },
    { id: "card", source: "// card" },
  ],
  dependencies: ["cn"],
})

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

  it("has every other shared variable except the fonts", () => {
    const { radius, ...others } = tokens.shared
    const withoutFonts = Object.entries(others).filter(
      ([id]) => !id.startsWith("font-")
    )
    expect(radius).toBeTruthy()
    expect(item.cssVars?.theme).toEqual(Object.fromEntries(withoutFonts))
  })
})
