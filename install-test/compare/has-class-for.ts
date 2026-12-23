import type { CatalogStyle, RuleId, StateId } from "@/domain/catalog"
import { splitClassList } from "@/properties/class-list"
import { parseClassName } from "@/properties/class-name"
import { statesOf } from "@/properties/states"

/** Whether the rule has a class that only applies in one of these states. */
export function hasClassFor(
  rules: CatalogStyle["rules"],
  ruleId: RuleId,
  ids: ReadonlyArray<StateId>
): boolean {
  const states = statesOf(ruleId).filter(
    ({ id, modifiers }) => ids.includes(id) && modifiers.length > 0
  )
  return splitClassList(rules[ruleId] ?? "").some((text) => {
    const { modifiers } = parseClassName(text)
    return states.some((state) =>
      state.modifiers.every((modifier) => modifiers.includes(modifier))
    )
  })
}
