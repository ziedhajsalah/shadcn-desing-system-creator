import type { CatalogPart, RuleId } from "@/domain/catalog"

/** The other rules that the element of a rule can have. */
export interface ElementRules {
  /** The rule that every variant and size has too. */
  readonly baseId: RuleId | null
  /** An element has one of these, but not always the same one. */
  readonly varyingIds: ReadonlyArray<RuleId>
  /**
   * The ones of those whose values win. Components list their classes in the order
   * base, variant, size, and the last one wins.
   */
  readonly strongerParts: ReadonlyArray<CatalogPart>
}

const ORDER = ["base", "variant", "size"]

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
  const varying = others.filter((part) => !isBase(part) && part.kind !== kind)
  return {
    baseId: others.find(isBase)?.ruleId ?? null,
    varyingIds: varying.map((part) => part.ruleId),
    strongerParts: varying.filter(
      (part) => ORDER.indexOf(part.kind) > ORDER.indexOf(kind)
    ),
  }
}

function elementIdOf(ruleId: RuleId): string {
  return ruleId.replace(/-(variant|size)-.+$/, "")
}
