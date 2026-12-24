import type { Catalog, StyleId } from "@/domain/catalog"
import { SCHEMA_VERSION } from "@/domain/design-schema"
import type { DesignSystem } from "@/domain/design-schema"
import { startingStyle } from "@/domain/starting-style"

/** A new, unedited design. Throws if the catalog does not have the style. */
export function createDesign(
  catalog: Catalog,
  styleId: StyleId,
  name: string
): DesignSystem {
  const start = { catalogVersion: catalog.version, style: styleId }
  startingStyle(start, catalog)

  return {
    schemaVersion: SCHEMA_VERSION,
    name,
    ...start,
    tokens: { shared: {}, light: {}, dark: {} },
    rules: {},
  }
}
