import type { Catalog, CatalogFont, CatalogStyle } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { themeFonts } from "@/domain/theme-fonts"

/** The fonts that a new design in this style has, without those of the computer. */
export function startingFonts(
  { id, label }: CatalogStyle,
  catalog: Catalog
): ReadonlyArray<CatalogFont> {
  return themeFonts(createDesign(catalog, id, label), catalog, "all").fonts
}
