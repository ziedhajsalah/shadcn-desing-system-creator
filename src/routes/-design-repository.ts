import { getCatalog } from "@/catalog"
import { createBrowserDeclinedUpgrades } from "@/storage/browser/browser-declined-upgrades"
import { createBrowserDesignRepository } from "@/storage/browser/browser-design-repository"
import { COUNT_DESIGNS_SCRIPT } from "@/storage/browser/count-designs-script"
import type { DeclinedUpgrades } from "@/storage/declined-upgrades"
import type { DesignRepository } from "@/storage/design-repository"

/**
 * The only place that knows where designs are saved. Routes pass it on to what
 * they show. On the server it answers "unavailable".
 */
export const designRepository: DesignRepository = createBrowserDesignRepository(
  () => window.localStorage,
  getCatalog
)

export const declinedUpgrades: DeclinedUpgrades = createBrowserDeclinedUpgrades(
  () => window.localStorage
)

/** For the HTML of a page that lists the designs. See `count-designs-script`. */
export const countDesignsScript: string = COUNT_DESIGNS_SCRIPT
