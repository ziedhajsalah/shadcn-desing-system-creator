import type { RuleId } from "@/domain/catalog"

/**
 * The rules that have a Tailwind utility, such as `shadow-md`, whatever comes
 * with it: `hover:shadow-md`, `shadow-md/50` and `shadow-md!` count too.
 */
export function findRulesUsing(
  utility: string,
  rules: Readonly<Record<RuleId, string>>
): ReadonlyArray<RuleId> {
  const use = new RegExp(String.raw`(^|[\s:])!?${utility}(/\S+)?!?(?=\s|$)`)
  return Object.keys(rules)
    .filter(isRuleId)
    .filter((id) => use.test(rules[id] ?? ""))
}

function isRuleId(id: string): id is RuleId {
  return id.startsWith("cn-")
}
