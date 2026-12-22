import { HeadContent, Scripts, createRootRoute } from "@tanstack/react-router"

import { APP_NAME } from "@/lib/app-name"
import appCss from "../styles.css?url"

declare module "@tanstack/react-router" {
  interface StaticDataRouteOption {
    /** For a page that brings its own stylesheet instead of the app's. */
    readonly hasOwnStyles?: boolean
  }
}

export const Route = createRootRoute({
  head: ({ matches }) => ({
    meta: [
      {
        charSet: "utf-8",
      },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1",
      },
      {
        title: APP_NAME,
      },
    ],
    links: matches.some(({ staticData }) => staticData.hasOwnStyles)
      ? []
      : [{ rel: "stylesheet", href: appCss }],
  }),
  notFoundComponent: () => (
    <main className="p-6">
      <h1 className="text-lg font-medium">Page not found</h1>
      <p>The requested page could not be found.</p>
    </main>
  ),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
