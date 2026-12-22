import { useEffect, useRef, useState } from "react"
import type { ThemeTokens } from "@/domain/catalog"
import { connectToPreview } from "@/preview/protocol"
import type { ColorScheme, EditorMessage } from "@/preview/protocol"
import type { PreviewViewId } from "@/preview/views"

interface PreviewFrameProps {
  readonly tokens: ThemeTokens
  /** Null while there is nothing to show yet. */
  readonly componentCss: string | null
  readonly colorScheme: ColorScheme
  readonly view: PreviewViewId
}

/** Shows the design in an iframe, so its theme cannot affect the editor. */
export function PreviewFrame({
  tokens,
  componentCss,
  colorScheme,
  view,
}: PreviewFrameProps) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [preview, setPreview] = useState<ReadyPreview | null>(null)

  useEffect(() => {
    const previewWindow = frame.current?.contentWindow
    if (!previewWindow) return

    const connection = connectToPreview(previewWindow, () => {
      // A new object each time: a page that has reloaded is empty, so the
      // effects below have to send everything again.
      setPreview({ send: connection.send })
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
    if (componentCss === null) return
    preview?.send({ type: "component-css", css: componentCss })
  }, [preview, componentCss])

  return (
    <iframe
      ref={frame}
      src="/preview"
      title="Preview"
      className="size-full border-0"
    />
  )
}

interface ReadyPreview {
  readonly send: (message: EditorMessage) => void
}
