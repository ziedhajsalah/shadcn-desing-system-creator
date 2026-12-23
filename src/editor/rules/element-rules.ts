import type { CatalogPart, RuleId } from "@/domain/catalog"

/** The other rules that the element of a rule can have. */
export interface ElementRules {
  /** The rule that every variant and size has too. */
  readonly baseId: RuleId | null
  /** An element has one of these, but not always the same one. */
  readonly varyingIds: ReadonlyArray<RuleId>
}

/**
 * A button has three rules: its base, one variant and one size. For a variant, the
 * varying ones are the sizes. The other variants say nothing about it.
 */
export function elementRulesOf(
  parts: ReadonlyArray<CatalogPart>,
  { ruleId, kind }: CatalogPart
): ElementRules {
  const elementId = elementIdOf(ruleId)
  const others = parts.filter(
    (part) => part.ruleId !== ruleId && elementIdOf(part.ruleId) === elementId
  )
  const isBase = (part: CatalogPart) => part.ruleId === elementId
  return {
    baseId: others.find(isBase)?.ruleId ?? null,
    varyingIds: others
      .filter((part) => !isBase(part) && part.kind !== kind)
      .map((part) => part.ruleId),
  }
}

function elementIdOf(ruleId: RuleId): string {
  return ruleId.replace(/-(variant|size)-.+$/, "")
}
