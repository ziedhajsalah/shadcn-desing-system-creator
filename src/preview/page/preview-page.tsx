import {
  memo,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import type { ComponentType } from "react"
import { flushSync } from "react-dom"
import { CatalogComponents } from "@/catalog/components/catalog-components"
import { iconSets } from "@/catalog/icons"
import { connectToEditor } from "@/preview/protocol"
import type { PreviewSelection, ShownComponents } from "@/preview/protocol"
import type { PreviewViewId } from "@/preview/views"
import { ComponentPage } from "./component-page"
import { DashboardPage } from "./examples/dashboard/dashboard-page"
import { SettingsPage } from "./examples/settings/settings-page"
import { SignInPage } from "./examples/sign-in/sign-in-page"
import { findRuleNames } from "./find-rule-names"
import { findSelected } from "./find-selected"
import { markElements } from "./mark-elements"
import { createPreviewSurface } from "./preview-surface"
import { hasSample } from "./samples"
import { stayOnPage } from "./stay-on-page"
import { shownStateOf } from "./samples/layout/shown-state"
import { useScrollPosition } from "./use-scroll-position"
import { watchClicks } from "./watch-clicks"
import { watchEscape } from "./watch-escape"

/**
 * Each one brings its own landmarks and headings. With `memo`, a rule change only
 * renders the components that use rules.
 */
const PAGES: Readonly<
  Record<PreviewViewId, ComponentType<{ componentId: string | null }>>
> = {
  component: memo(ComponentPage),
  dashboard: memo(DashboardPage),
  settings: memo(SettingsPage),
  "sign-in": memo(SignInPage),
}

/** The page inside the editor's iframe. It shows what the editor sends. */
export function PreviewPage() {
  const [view, setView] = useState<PreviewViewId>("component")
  const [selection, setSelection] = useState<PreviewSelection>({
    componentId: null,
    ruleId: null,
    stateId: "default",
  })
  const previous = useRef<PreviewSelection | null>(null)
  const [components, setComponents] = useState<ShownComponents | null>(null)
  const { componentId } = selection
  const isOneComponent = view === "component" && hasSample(componentId)
  const shown = isOneComponent ? `component ${componentId}` : view
  const keepInPlace = useScrollPosition(shown, selection)
  const onClicked = useEffectEvent(keepInPlace)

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
        case "selection":
          return setSelection(message.selection)
        case "components":
          // At once, so that no frame shows new CSS with old classes.
          return surface.setComponentCss(message.css, () =>
            flushSync(() => setComponents(message))
          )
      }
    })
    const stopWatching = watchClicks(document, (element) => {
      const ruleNames = findRuleNames(element)
      if (ruleNames.length === 0) return
      onClicked(element)
      editor.send({
        type: "clicked",
        element: { ruleNames, shownState: shownStateOf(element) },
      })
    })
    const stopEscape = watchEscape(window, () => editor.send({ type: "leave" }))
    editor.send({ type: "ready" })

    return () => {
      stopWatching()
      stopEscape()
      editor.close()
      surface.remove()
    }
  }, [])

  useEffect(() => stayOnPage(document), [])

  // The selection is a new object each time that someone selects something, also
  // when it is the same part again.
  useLayoutEffect(() => {
    const elements = findSelected(document, selection, previous.current)
    previous.current = selection
    if (elements.length > 0) return markElements(document, elements)
  }, [selection])

  // Without its CSS, a component would show for a moment as plain HTML.
  if (!components) return <LoadingPage />
  const Page = PAGES[view]
  return (
    <CatalogComponents
      version={components.catalogVersion}
      rules={components.rules}
      icons={iconSets[components.iconLibrary]}
    >
      <Page componentId={componentId} />
    </CatalogComponents>
  )
}

function LoadingPage() {
  return (
    <main>
      <h1 className="sr-only">Preview</h1>
    </main>
  )
}
