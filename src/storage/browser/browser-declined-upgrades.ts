import type { DeclinedUpgrades } from "@/storage/declined-upgrades"

/** Not that of the designs: the list of those has every key that starts with it. */
export const KEY_START = "shadcn-design-system-creator/declined-upgrade/"

/**
 * `openStorage` gives the storage, such as `() => window.localStorage`. Without
 * one, the offer comes back when the design opens again.
 */
export function createBrowserDeclinedUpgrades(
  openStorage: () => Pick<Storage, "getItem" | "setItem">
): DeclinedUpgrades {
  return {
    has(designId, version) {
      try {
        return openStorage().getItem(KEY_START + designId) === version
      } catch {
        return false
      }
    },
    add(designId, version) {
      try {
        openStorage().setItem(KEY_START + designId, version)
      } catch {
        // The storage is full or blocked. The editor says so about the design.
      }
    },
  }
}
