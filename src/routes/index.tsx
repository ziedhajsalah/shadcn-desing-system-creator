import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/")({ component: HomePage })

function HomePage() {
  return (
    <main className="p-6">
      <h1 className="text-lg font-medium">shadcn design system creator</h1>
    </main>
  )
}
