import type { RuleId } from "@/domain/catalog"

/**
 * The names of the rules of an element and of each element around it, from the
 * inside out. Elements without a rule are left out.
 */
export function findRuleNames(element: Element): Array<Array<RuleId>> {
  const found: Array<Array<RuleId>> = []
  for (let next: Element | null = element; next; next = next.parentElement) {
    const names = [...next.classList].filter(isRuleName)
    if (names.length > 0) found.push(names)
  }
  return found
}

/** Finds the elements that can have a rule. */
export const HAS_RULE_NAME = `[class*="cn-"]`

function isRuleName(className: string): className is RuleId {
  return className.startsWith("cn-")
}
