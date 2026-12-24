import { createFileRoute } from "@tanstack/react-router"
import { createIsomorphicFn } from "@tanstack/react-start"
import { currentCatalog } from "@/catalog"
import { HomePage } from "@/home/home-page"
import styleFontsCss from "../home/style-fonts.css?url"
import { countDesignsScript, designRepository } from "./-design-repository"

/** The server cannot know them. */
const listDesigns = createIsomorphicFn()
  .server(() => null)
  .client(() => designRepository.list())

export const Route = createFileRoute("/")({
  loader: {
    // For someone who comes from the editor: the designs are there as soon as
    // the page shows.
    handler: () => listDesigns(),
    // An older list would show first otherwise, without the latest changes.
    staleReloadMode: "blocking",
  },
  // Not in styles.css, which the editor has too.
  head: () => ({ links: [{ rel: "stylesheet", href: styleFontsCss }] }),
  component: Home,
})

function Home() {
  return (
    <HomePage
      catalog={currentCatalog}
      repository={designRepository}
      saved={Route.useLoaderData()}
      countDesignsScript={countDesignsScript}
    />
  )
}
