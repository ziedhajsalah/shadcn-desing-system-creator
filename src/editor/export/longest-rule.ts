import type { RuleId } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"

/** The changed rule with the most characters, or null if no rule changed. */
export function longestRule({ rules }: DesignSystem): RuleId | null {
  const lengths = Object.entries(rules).map(
    ([id, classes = ""]) => [id as RuleId, classes.length] as const
  )
  lengths.sort(([, a], [, b]) => b - a)
  return lengths[0]?.[0] ?? null
}
