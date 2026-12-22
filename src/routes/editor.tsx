import { createFileRoute } from "@tanstack/react-router"
import { useEffect, useState } from "react"
import { getCatalog } from "@/catalog"
import { Editor } from "@/editor/editor"
import { startingDesign } from "@/editor/starting-design"
import { createDesignStore } from "@/editor/state/design-store"
import { createPreviewCompiler } from "@/preview/compiler/create-preview-compiler"
import { startCompileWorker } from "@/preview/compiler/start-compile-worker"

export const Route = createFileRoute("/editor")({
  ssr: false,
  component: EditorPage,
})

/** The only place that knows which compiler and which design the editor uses. */
function EditorPage() {
  const [compiler] = useState(() => createPreviewCompiler(startCompileWorker))
  useEffect(() => compiler.dispose, [compiler])
  const [designStore] = useState(() =>
    createDesignStore(startingDesign(), getCatalog)
  )

  return <Editor designStore={designStore} compiler={compiler} />
}
