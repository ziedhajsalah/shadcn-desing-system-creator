import type { CatalogFont } from "@/domain/catalog"

/** The value of a heading font that follows the body font. */
export const SAME_AS_BODY = "var(--font-sans)"

/** What the value of a font variable stands for. */
export type FontChoice =
  | { readonly kind: "catalog"; readonly font: CatalogFont }
  | { readonly kind: "same-as-body" }
  /** Such as the system fonts that most styles start with for code. */
  | { readonly kind: "other" }

/**
 * Finds which font a design uses. Compares the whole value as text, because
 * designs store the catalog's own values.
 */
export function readFontChoice(
  value: string,
  fonts: ReadonlyArray<CatalogFont>
): FontChoice {
  if (value === SAME_AS_BODY) return { kind: "same-as-body" }
  const font = fonts.find((candidate) => candidate.value === value)
  return font ? { kind: "catalog", font } : { kind: "other" }
}
