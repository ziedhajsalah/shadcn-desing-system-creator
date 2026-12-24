import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { currentCatalog, getCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { EditorProvider } from "@/editor/state/editor-context"
import { createDesignStore } from "@/editor/state/design-store"
import { LinkToDesign } from "./link-to-design"

const design = createDesign(currentCatalog, "nova", "Test")

afterEach(() => vi.unstubAllGlobals())

describe("LinkToDesign", () => {
  // Not in e2e/sharing.spec.ts, where the app only has an address of this computer.
  it.each([
    ["http://localhost:3000", true],
    ["https://designs.example", false],
  ])("says where the link works: %s, %s", (origin, isSaid) => {
    const text = render(origin, design)

    expect(text.includes("This link only works on this computer.")).toBe(isSaid)
    expect(text).toContain(`${origin}/editor#`)
  })

  it("says why there is no link", () => {
    const rules = { "cn-card": "p-4 ".repeat(70_000) }
    const text = render("https://designs.example", { ...design, rules })

    expect(text).toContain(
      "This design cannot be shared with a link. This design is too large to fit in a link."
    )
    expect(text).not.toContain("Copy link")
  })
})

function render(origin: string, shared: DesignSystem): string {
  const { hostname } = new URL(origin)
  vi.stubGlobal("window", { location: { origin, hostname } })
  return renderToStaticMarkup(
    <EditorProvider
      designStore={createDesignStore(shared, getCatalog)}
      initialSelection={{ kind: "theme", sectionId: "colors" }}
    >
      <LinkToDesign />
    </EditorProvider>
  )
}
