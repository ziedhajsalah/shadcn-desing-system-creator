import { useEffect, useEffectEvent, useRef, useState } from "react"
import type { ThemeTokens } from "@/domain/catalog"
import type { ComponentCss } from "@/preview/preview-compiler"
import { connectToPreview } from "@/preview/protocol"
import type {
  ClickedElement,
  ColorScheme,
  EditorMessage,
  PreviewSelection,
} from "@/preview/protocol"
import type { PreviewViewId } from "@/preview/views"

export interface PreviewFrameProps {
  readonly tokens: ThemeTokens
  /** Null while there is nothing to show yet. */
  readonly componentCss: ComponentCss | null
  readonly colorScheme: ColorScheme
  readonly view: PreviewViewId
  /** Each new object marks its elements, also if it says the same. */
  readonly selection: PreviewSelection
  readonly onClick: (element: ClickedElement) => void
  /** Called when someone leaves the preview with Escape. */
  readonly onLeave: () => void
  /**
   * Called with the window inside the iframe each time a page has loaded in it.
   * Listeners on that window go away with the page.
   */
  readonly onLoad?: (preview: Window) => void
  /**
   * Called with the values of all font variables whose font did not load. A page
   * that has just loaded in the iframe tries again, so then there are none.
   */
  readonly onFailedFontsChange?: (values: ReadonlySet<string>) => void
}

/** Shows the design in an iframe, so its theme cannot affect the editor. */
export function PreviewFrame({
  tokens,
  componentCss,
  colorScheme,
  view,
  selection,
  onClick,
  onLeave,
  onLoad,
  onFailedFontsChange,
}: PreviewFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [preview, setPreview] = useState<ReadyPreview | null>(null)
  const reportFailedFonts = useEffectEvent((values: ReadonlySet<string>) =>
    onFailedFontsChange?.(values)
  )
  const reportClick = useEffectEvent(onClick)
  const reportLeave = useEffectEvent(onLeave)

  useEffect(() => {
    const previewWindow = frame.current?.contentWindow
    if (!previewWindow) return

    let failedFonts: ReadonlySet<string> = new Set()
    const connection = connectToPreview(previewWindow, (message) => {
      switch (message.type) {
        case "ready":
          // A new object each time: a page that has reloaded is empty, so the
          // effects below have to send everything again.
          setPreview({ send: connection.send })
          failedFonts = new Set()
          return reportFailedFonts(failedFonts)
        case "font-failed":
          failedFonts = new Set([...failedFonts, message.value])
          return reportFailedFonts(failedFonts)
        case "clicked":
          return reportClick(message.element)
        case "leave":
          return reportLeave()
      }
    })
    return connection.close
  }, [])

  useEffect(() => {
    preview?.send({ type: "theme", tokens })
  }, [preview, tokens])

  useEffect(() => {
    preview?.send({ type: "color-scheme", scheme: colorScheme })
  }, [preview, colorScheme])

  useEffect(() => {
    preview?.send({ type: "view", view })
  }, [preview, view])

  useEffect(() => {
    preview?.send({ type: "selection", selection })
  }, [preview, selection])

  useEffect(() => {
    if (componentCss === null) return
    preview?.send({ type: "component-css", ...componentCss })
  }, [preview, componentCss])

  return (
    <iframe
      ref={frame}
      src="/preview"
      title="Preview"
      className="size-full border-0"
      onLoad={({ currentTarget }) => {
        if (currentTarget.contentWindow) onLoad?.(currentTarget.contentWindow)
      }}
    />
  )
}

interface ReadyPreview {
  readonly send: (message: EditorMessage) => void
}
