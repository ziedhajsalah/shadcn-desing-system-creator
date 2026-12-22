import { createFileRoute } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { TrialEditor } from "@/editor/trial/trial-editor"
import { createPreviewCompiler } from "@/preview/compiler/create-preview-compiler"
import { startCompileWorker } from "@/preview/compiler/start-compile-worker"

export const Route = createFileRoute("/editor")({
  ssr: false,
  component: EditorPage,
})

/** The only place that knows which compiler the editor uses. */
function EditorPage() {
  const [compiler] = useState(() => createPreviewCompiler(startCompileWorker))
  useEffect(() => compiler.dispose, [compiler])

  return <TrialEditor compiler={compiler} />
}
