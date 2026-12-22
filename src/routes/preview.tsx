import { createFileRoute } from "@tanstack/react-router"
import { PreviewPage } from "@/preview/page/preview-page"
import previewCss from "../preview/page/page.css?url"

/**
 * The page inside the editor's preview iframe. It has to look like someone
 * else's project, so the app's own styles must not reach it.
 */
export const Route = createFileRoute("/preview")({
  ssr: false,
  staticData: { hasOwnStyles: true },
  head: () => ({ links: [{ rel: "stylesheet", href: previewCss }] }),
  component: PreviewPage,
})
