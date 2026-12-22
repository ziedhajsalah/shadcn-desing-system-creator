import { useEffect, useLayoutEffect, useState } from "react"
import type { ComponentType } from "react"
import { connectToEditor } from "@/preview/protocol"
import type { PreviewViewId } from "@/preview/views"
import { ComponentPage } from "./component-page"
import { DashboardPage } from "./examples/dashboard/dashboard-page"
import { SettingsPage } from "./examples/settings/settings-page"
import { SignInPage } from "./examples/sign-in/sign-in-page"
import { createPreviewSurface } from "./preview-surface"
import { stayOnPage } from "./stay-on-page"

/** Each one brings its own landmarks and headings. */
const PAGES: Readonly<Record<PreviewViewId, ComponentType>> = {
  component: ComponentPage,
  dashboard: DashboardPage,
  settings: SettingsPage,
  "sign-in": SignInPage,
}

/** The page inside the editor's iframe. It shows what the editor sends. */
export function PreviewPage() {
  const [view, setView] = useState<PreviewViewId>("component")
  const [hasComponentCss, setHasComponentCss] = useState(false)

  useEffect(() => {
    const surface = createPreviewSurface(document, (value) =>
      editor.send({ type: "font-failed", value })
    )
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

  useEffect(() => stayOnPage(document), [])

  // Another page starts at its top, wherever the last one was scrolled to.
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [view])

  // Without its CSS, a component would show for a moment as plain HTML.
  if (!hasComponentCss) return <LoadingPage />
  const Page = PAGES[view]
  return <Page />
}

function LoadingPage() {
  return (
    <main>
      <h1 className="sr-only">Preview</h1>
    </main>
  )
}
