import { getCatalog } from "@/catalog"
import { createBrowserDesignRepository } from "@/storage/browser/browser-design-repository"
import type { DesignRepository } from "@/storage/design-repository"

/**
 * The only place that knows where designs are saved. Routes pass it on to what
 * they show. On the server it answers "unavailable".
 */
export const designRepository: DesignRepository = createBrowserDesignRepository(
  () => window.localStorage,
  getCatalog
)
