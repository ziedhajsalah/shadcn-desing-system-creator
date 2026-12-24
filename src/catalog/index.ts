import type { Catalog } from "@/domain/catalog"
import { catalog as catalog202612 } from "./2026-12/catalog"
import { createTestCatalog } from "./test-version/create-test-catalog"

/**
 * Every version that a design can be built on, the newest first. None is ever
 * removed or changed, because links and saved designs refer to it.
 */
export const catalogs: readonly [Catalog, ...Array<Catalog>] = [catalog202612]

/** The version that new designs are built on. */
export const currentCatalog: Catalog = catalogs[0]

/**
 * Null in a production build, which has nothing of the test version. The question
 * mark is for Playwright: its tests import this file without Vite.
 */
// eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
const testCatalog = import.meta.env?.DEV
  ? createTestCatalog(currentCatalog)
  : null

/** The catalog with this version, or undefined if there is none. */
export function getCatalog(version: string): Catalog | undefined {
  if (testCatalog?.version === version) return testCatalog
  return catalogs.find((catalog) => catalog.version === version)
}

/** The folder with the files of a version. The test version is mostly a copy. */
export function folderOf(version: string): string {
  return testCatalog?.version === version ? currentCatalog.version : version
}
