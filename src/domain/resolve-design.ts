import type { Catalog, CatalogStyle } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { startingStyle } from "@/domain/starting-style"

/** Every theme variable and every rule, with the user's edits applied. */
export interface ResolvedDesign extends Pick<
  CatalogStyle,
  "tokens" | "rules" | "iconLibrary"
> {
  /** Which copy of shadcn's files the rules belong to. */
  readonly catalogVersion: string
}

/** Throws if the design was made with another catalog. */
export function resolveDesign(
  design: DesignSystem,
  catalog: Catalog
): ResolvedDesign {
  const { tokens, rules, iconLibrary } = startingStyle(design, catalog)

  return {
    catalogVersion: catalog.version,
    tokens: {
      shared: applyEdits(tokens.shared, design.tokens.shared),
      light: applyEdits(tokens.light, design.tokens.light),
      dark: applyEdits(tokens.dark, design.tokens.dark),
    },
    rules: applyEdits(rules, design.rules),
    iconLibrary,
  }
}

/** Not a spread: an edit set to `undefined` would erase the starting value. */
function applyEdits<TId extends string>(
  start: Readonly<Record<TId, string>>,
  edits: Readonly<Partial<Record<TId, string>>>
): Record<TId, string> {
  const result: Record<TId, string> = { ...start }
  for (const id in start) result[id] = edits[id] ?? start[id]
  return result
}
