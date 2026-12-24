import { currentCatalog, getCatalog } from "@/catalog"
import { createTestCatalog } from "@/catalog/test-version/create-test-catalog"
import { createDesign } from "@/domain/create-design"
import type { Catalog } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import type { DesignChange } from "@/domain/edit-design"

/**
 * An older version of shadcn's files, which only exists for tests. Its default
 * button is higher, its colours and radius are others, and its badge is another
 * element.
 */
export const olderCatalog = createTestCatalog(currentCatalog)

/** A design that was made with the older version, with these changes. */
export function olderDesign(
  name: string,
  ...changes: ReadonlyArray<DesignChange>
): DesignSystem {
  return changes.reduce<DesignSystem>(
    (design, change) => change(design),
    createDesign(olderCatalog, "nova", name)
  )
}

/** The catalog of a design. Here, `getCatalog` does not know the older version. */
export function catalogOf({ catalogVersion }: DesignSystem): Catalog {
  const catalog =
    catalogVersion === olderCatalog.version
      ? olderCatalog
      : getCatalog(catalogVersion)
  if (!catalog) throw new Error(`There is no catalog ${catalogVersion}.`)
  return catalog
}
