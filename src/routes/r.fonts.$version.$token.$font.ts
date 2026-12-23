import { createFileRoute } from "@tanstack/react-router"

/** The address of a font. The answer at `/r/<payload>` sends the CLI here. */
export const Route = createFileRoute("/r/fonts/$version/$token/$font")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        // Not at the top, so that it stays out of the browser's files.
        const { respondToFont } =
          await import("@/export/respond-to-font.server")
        return respondToFont(params.version, params.token, params.font)
      },
    },
  },
})
