import { createFileRoute } from "@tanstack/react-router"
import { readFontsQuery } from "@/domain/theme-fonts"

/**
 * The address in the install command: `npx shadcn add <origin>/r/<payload>`. With
 * `?fonts=all` it also brings the fonts that the design does not change.
 */
export const Route = createFileRoute("/r/$payload")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        // Loaded here and not at the top, because the browser also loads this
        // file, and the compiler only runs in Node.
        const { respondToInstall } =
          await import("@/export/respond-to-install.server")
        const { origin, searchParams } = new URL(request.url)
        return respondToInstall(params.payload, {
          origin,
          fonts: readFontsQuery(searchParams),
        })
      },
    },
  },
})
