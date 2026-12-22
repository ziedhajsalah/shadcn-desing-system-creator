import { createFileRoute } from "@tanstack/react-router"

/** The address in the install command: `npx shadcn add <origin>/r/<payload>`. */
export const Route = createFileRoute("/r/$payload")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        // Loaded here and not at the top, because the browser also loads this
        // file, and the compiler only runs in Node.
        const { respondToInstall } =
          await import("@/export/respond-to-install.server")
        return respondToInstall(params.payload)
      },
    },
  },
})
