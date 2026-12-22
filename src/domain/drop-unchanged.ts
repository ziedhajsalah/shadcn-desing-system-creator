import type { Catalog } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { startingStyle } from "@/domain/starting-style"

/**
 * A value equal to the starting value is not an edit: this removes it, so
 * undoing a change by hand gives the same design as never making it.
 */
export function dropUnchanged(
  design: DesignSystem,
  catalog: Catalog
): DesignSystem {
  const { tokens, rules } = startingStyle(design, catalog)

  return {
    ...design,
    tokens: {
      shared: changedOnly(design.tokens.shared, tokens.shared),
      light: changedOnly(design.tokens.light, tokens.light),
      dark: changedOnly(design.tokens.dark, tokens.dark),
    },
    rules: changedOnly(design.rules, rules),
  }
}

function changedOnly<TId extends string>(
  edits: Readonly<Partial<Record<TId, string>>>,
  start: Readonly<Record<TId, string>>
): Partial<Record<TId, string>> {
  const changed: Partial<Record<TId, string>> = {}
  for (const id in edits) {
    const value = edits[id]
    if (value !== undefined && value !== start[id]) changed[id] = value
  }
  return changed
}
