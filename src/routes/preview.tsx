import { createFileRoute } from "@tanstack/react-router"

/** The page inside the editor's preview iframe. */
export const Route = createFileRoute("/preview")({
  ssr: false,
  component: PreviewPage,
})

function PreviewPage() {
  return (
    <main className="p-6">
      <h1 className="text-lg font-medium">Preview</h1>
    </main>
  )
}
