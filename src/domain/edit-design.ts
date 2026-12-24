import type { ColorTokenId, RuleId, SharedTokenId } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"

/**
 * Returns the design with something changed. It may leave values in that equal
 * the starting style: call `dropUnchanged` after it.
 */
export type DesignChange = (design: DesignSystem) => DesignSystem

export type TokenId = SharedTokenId | ColorTokenId

export function setSharedToken(id: SharedTokenId, value: string): DesignChange {
  return (design) => ({
    ...design,
    tokens: {
      ...design.tokens,
      shared: { ...design.tokens.shared, [id]: value },
    },
  })
}

export function setColorToken(
  scheme: "light" | "dark",
  id: ColorTokenId,
  value: string
): DesignChange {
  return (design) => ({
    ...design,
    tokens: {
      ...design.tokens,
      [scheme]: { ...design.tokens[scheme], [id]: value },
    },
  })
}

export function setRule(id: RuleId, classes: string): DesignChange {
  return (design) => ({ ...design, rules: { ...design.rules, [id]: classes } })
}

/** Takes a name that `readDesignName` has accepted. */
export function rename(name: string): DesignChange {
  return (design) => ({ ...design, name })
}

/** Gives these variables their starting value: a colour in light and in dark. */
export function resetTokens(ids: ReadonlyArray<TokenId>): DesignChange {
  return (design) => ({
    ...design,
    tokens: {
      shared: without(design.tokens.shared, ids),
      light: without(design.tokens.light, ids),
      dark: without(design.tokens.dark, ids),
    },
  })
}

export function resetRules(ids: ReadonlyArray<RuleId>): DesignChange {
  return (design) => ({ ...design, rules: without(design.rules, ids) })
}

/** Whether any of these variables differs from the starting style. */
export function hasTokenEdits(
  { tokens }: DesignSystem,
  ids: ReadonlyArray<TokenId>
): boolean {
  return [tokens.shared, tokens.light, tokens.dark].some((edits) =>
    ids.some((id) => Object.hasOwn(edits, id))
  )
}

/** Whether any colour of this mode differs from the starting style. */
export function hasColorEdits(
  { tokens }: DesignSystem,
  scheme: "light" | "dark"
): boolean {
  return Object.keys(tokens[scheme]).length > 0
}

/** Whether any of these rules differs from the starting style. */
export function hasRuleEdits(
  { rules }: DesignSystem,
  ids: ReadonlyArray<RuleId>
): boolean {
  return ids.some((id) => Object.hasOwn(rules, id))
}

type Edits<TId extends string> = Readonly<Partial<Record<TId, string>>>

function without<TId extends string>(
  edits: Edits<TId>,
  ids: ReadonlyArray<string>
): Edits<TId> {
  const rest: Partial<Record<TId, string>> = { ...edits }
  for (const id in edits) if (ids.includes(id)) delete rest[id]
  return rest
}
