import { getCatalog } from "@/catalog"
import { createBrowserDesignRepository } from "@/storage/browser/browser-design-repository"
import { COUNT_DESIGNS_SCRIPT } from "@/storage/browser/count-designs-script"
import type { DesignRepository } from "@/storage/design-repository"

/**
 * The only place that knows where designs are saved. Routes pass it on to what
 * they show. On the server it answers "unavailable".
 */
export const designRepository: DesignRepository = createBrowserDesignRepository(
  () => window.localStorage,
  getCatalog
)

/** For the HTML of a page that lists the designs. See `count-designs-script`. */
export const countDesignsScript: string = COUNT_DESIGNS_SCRIPT
