import { currentCatalog } from "@/catalog"
import type { RuleId, StateId } from "@/domain/catalog"
import { startingStyle } from "@/domain/starting-style"
import { changeProperty } from "@/properties/change-property"
import type { ColorValue } from "@/properties/color"
import { inDark } from "@/properties/property-adapter"
import type { PropertyAdapter } from "@/properties/property-adapter"
import { statesOf } from "@/properties/states"
import { unedited } from "../starting-design"

/** Changes one property of a rule, and says how the class list looks then. */
type Edit = (ruleId: RuleId, classes: string) => string

/** What a control of the editor does. `null` removes the value. */
export function set<TValue>(
  property: PropertyAdapter<TValue>,
  value: TValue | null,
  stateId: StateId = "default",
  mode: "light" | "dark" = "light"
): Edit {
  return (ruleId, classes) => {
    const state = statesOf(ruleId).find(({ id }) => id === stateId)
    if (!state) throw new Error(`${ruleId} has no state "${stateId}".`)

    const { rules } = startingStyle(unedited, currentCatalog)
    const changed = changeProperty(
      property,
      classes,
      rules[ruleId] ?? "",
      mode === "dark" ? inDark(state) : state,
      value
    )
    if (changed !== classes) return changed
    // Such an edit would compare nothing.
    throw new Error(`${property.label} of ${ruleId} already has this value.`)
  }
}

/** A rule after these edits, one after the other. */
export function edit(ruleId: RuleId, ...edits: ReadonlyArray<Edit>) {
  const { rules } = startingStyle(unedited, currentCatalog)
  const classes = edits.reduce(
    (current, change) => change(ruleId, current),
    rules[ruleId] ?? ""
  )
  return { [ruleId]: classes }
}

export const color = (name: ColorValue["color"], percent = 100): ColorValue =>
  name === "transparent" ? { color: name } : { color: name, opacity: percent }
export const steps = (amount: number) => ({ amount, unit: "spacing" }) as const
export const pixels = (amount: number) => ({ amount, unit: "px" }) as const
