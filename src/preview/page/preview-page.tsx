import { useEffect, useState } from "react"
import { connectToEditor } from "@/preview/protocol"
import type { PreviewViewId } from "@/preview/views"
import { createPreviewSurface } from "./preview-surface"
import { ButtonSample } from "./samples/button"

/** The page inside the editor's iframe. It shows what the editor sends. */
export function PreviewPage() {
  const [view, setView] = useState<PreviewViewId>("component")
  const [hasComponentCss, setHasComponentCss] = useState(false)

  useEffect(() => {
    const surface = createPreviewSurface(document)
    const editor = connectToEditor((message) => {
      switch (message.type) {
        case "theme":
          return surface.setTheme(message.tokens)
        case "color-scheme":
          return surface.setColorScheme(message.scheme)
        case "view":
          return setView(message.view)
        case "component-css":
          surface.setComponentCss(message.css)
          return setHasComponentCss(true)
      }
    })
    editor.send({ type: "ready" })

    return () => {
      editor.close()
      surface.remove()
    }
  }, [])

  return (
    <main className="p-6">
      <h1 className="sr-only">Preview</h1>
      {/* Without its CSS, a component would show for a moment as plain HTML. */}
      {hasComponentCss && view === "component" && <ButtonSample />}
    </main>
  )
}
