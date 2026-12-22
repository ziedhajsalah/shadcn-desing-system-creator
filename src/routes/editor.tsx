import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/editor")({
  ssr: false,
  component: EditorPage,
})

function EditorPage() {
  return (
    <main className="p-6">
      <h1 className="text-lg font-medium">Editor</h1>
    </main>
  )
}
