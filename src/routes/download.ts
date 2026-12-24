import { createFileRoute, notFound } from "@tanstack/react-router"
import { readFontsQuery } from "@/domain/theme-fonts"

/**
 * Gives the zip of the design in the body, as the payload of a link. With
 * `?fonts=all` it also has the fonts that the design does not change.
 */
export const Route = createFileRoute("/download")({
  // Someone who opens the address would get an empty page.
  beforeLoad: () => {
    throw notFound()
  },
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Loaded here and not at the top, because the browser also loads this
        // file, and the compiler only runs in Node.
        const { respondToDownload } =
          await import("@/export/respond-to-download.server")
        const { searchParams } = new URL(request.url)
        return respondToDownload(request.body, readFontsQuery(searchParams))
      },
    },
  },
})
