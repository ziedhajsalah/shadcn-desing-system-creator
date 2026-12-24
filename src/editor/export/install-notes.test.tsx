import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, expect, it, vi } from "vitest"
import { currentCatalog, getCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { EditorProvider } from "@/editor/state/editor-context"
import { createDesignStore } from "@/editor/state/design-store"
import { InstallNotes } from "./install-notes"

afterEach(() => vi.unstubAllGlobals())

// Not in e2e/export.spec.ts, where the app only has an address of this computer.
it.each([
  ["localhost", true],
  ["designs.example", false],
])("says that the app has to keep running: %s, %s", (hostname, isSaid) => {
  const notes = render(hostname)

  expect(notes.includes("Keep this app running")).toBe(isSaid)
  expect(notes).toContain("Your project needs:")
})

function render(hostname: string): string {
  vi.stubGlobal("window", { location: { hostname } })
  const design = createDesign(currentCatalog, "nova", "Test")
  return renderToStaticMarkup(
    <EditorProvider
      designStore={createDesignStore(design, getCatalog)}
      initialSelection={{ kind: "theme", sectionId: "colors" }}
    >
      <InstallNotes hasFonts={false} onShowCss={() => {}} />
    </EditorProvider>
  )
}
