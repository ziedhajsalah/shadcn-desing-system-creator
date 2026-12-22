import type { Catalog } from "@/domain/catalog"
import { catalog as catalog202612 } from "./2026-12/catalog"

/** The version new designs are built on. */
export const currentCatalog: Catalog = catalog202612

/** Every version a saved design may still refer to. */
const catalogs: ReadonlyArray<Catalog> = [catalog202612]

/** The catalog with this version, or undefined if there is none. */
export function getCatalog(version: string): Catalog | undefined {
  return catalogs.find((catalog) => catalog.version === version)
}
