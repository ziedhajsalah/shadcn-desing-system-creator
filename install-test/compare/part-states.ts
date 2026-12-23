import type { RuleId, StateId } from "@/domain/catalog"
import { statesOf } from "@/properties/states"

/** One part of a component in one of its states. */
export interface PartInState {
  readonly ruleId: RuleId
  readonly id: StateId
  /** Finds the elements that are in it, in the preview. */
  readonly selector: string
}

/**
 * Every state, except the default one, that each part can be in. The rules for
 * variants and sizes have the states of the part that they belong to.
 */
export function listPartStates(
  ruleIds: ReadonlyArray<RuleId>
): Array<PartInState> {
  return ruleIds
    .filter((ruleId) => partOf(ruleId) === ruleId)
    .flatMap((ruleId) =>
      statesOf(ruleId)
        .filter(({ modifiers }) => modifiers.length > 0)
        .map(({ id, modifiers }) => ({
          ruleId,
          id,
          selector: `.${ruleId}${modifiers.map(toSelector).join("")}`,
        }))
    )
}

/** The rule of the part that a variant or a size belongs to. */
export function partOf(ruleId: RuleId): RuleId {
  return ruleId.replace(/-(variant|size)-.+$/, "") as RuleId
}

/** What Tailwind's modifier looks for: `data-[size=sm]` is `[data-size="sm"]`. */
function toSelector(modifier: string): string {
  const [, condition, group] = /^group-(.+)\/(\w+)$/.exec(modifier) ?? []
  if (condition) return `:is(.group\\/${group}${toSelector(condition)} *)`

  const [, name, value] = /^data-\[([\w-]+)=([\w-]+)\]$/.exec(modifier) ?? []
  if (name) return `[data-${name}="${value}"]`
  if (modifier.startsWith("data-")) return `[${modifier}]`
  if (modifier.startsWith("aria-")) return `[${modifier}="true"]`
  return `:${modifier}`
}
