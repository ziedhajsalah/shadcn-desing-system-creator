import type { Catalog, CatalogStyle, StyleId } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"

export function findStyle(
  catalog: Catalog,
  id: StyleId
): CatalogStyle | undefined {
  return catalog.styles.find((style) => style.id === id)
}

/**
 * The style that a design's edits apply to. `parseDesign` has already checked
 * that it exists, so a design from another catalog is a bug in the caller, and
 * this throws.
 */
export function startingStyle(
  design: Pick<DesignSystem, "catalogVersion" | "style">,
  catalog: Catalog
): CatalogStyle {
  if (catalog.version !== design.catalogVersion) {
    throw new Error(
      `The design needs catalog ${design.catalogVersion}, not ${catalog.version}.`
    )
  }
  const style = findStyle(catalog, design.style)
  if (!style) {
    throw new Error(`Catalog ${catalog.version} has no style ${design.style}.`)
  }
  return style
}
