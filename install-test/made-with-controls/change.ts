import type { CatalogStyle, RuleId, StateId } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { changeProperty } from "@/properties/change-property"
import type { ColorValue } from "@/properties/color"
import { inDark } from "@/properties/property-adapter"
import type { PropertyAdapter } from "@/properties/property-adapter"
import { statesOf } from "@/properties/states"

/** A rule while it is edited. */
interface EditedRule {
  readonly ruleId: RuleId
  readonly classes: string
  /** Its class list in the starting style. */
  readonly start: string
}

/** Changes one property of a rule, and says how the class list looks then. */
type Edit = (rule: EditedRule) => string

/** A rule after some edits, one after the other. */
type EditRule = (
  ruleId: RuleId,
  ...edits: ReadonlyArray<Edit>
) => DesignSystem["rules"]

/** The edits to the rules of a component. They are the same for every style. */
export type RuleEdits = (edit: EditRule) => DesignSystem["rules"]

/** For the rules of one style. */
export function startFrom(rules: CatalogStyle["rules"]): EditRule {
  return (ruleId, ...edits) => {
    const start = rules[ruleId] ?? ""
    const classes = edits.reduce(
      (current, change) => change({ ruleId, classes: current, start }),
      start
    )
    return { [ruleId]: classes }
  }
}

/** What a control of the editor does. `null` removes the value. */
export function set<TValue>(
  property: PropertyAdapter<TValue>,
  value: TValue | null,
  stateId?: StateId,
  mode?: "light" | "dark"
): Edit {
  return setEither(property, [value], stateId, mode)
}

/**
 * For a value that some style starts with. That style gets the next one, so that
 * the edit changes something in every style.
 */
export function setEither<TValue>(
  property: PropertyAdapter<TValue>,
  values: ReadonlyArray<TValue | null>,
  stateId: StateId = "default",
  mode: "light" | "dark" = "light"
): Edit {
  return ({ ruleId, classes, start }) => {
    const state = statesOf(ruleId).find(({ id }) => id === stateId)
    if (!state) throw new Error(`${ruleId} has no state "${stateId}".`)

    const condition = mode === "dark" ? inDark(state) : state
    const changed = values
      .map((value) =>
        changeProperty(property, classes, start, condition, value)
      )
      .find((result) => result !== classes)
    if (changed !== undefined) return changed
    // Such an edit would compare nothing.
    throw new Error(`${property.label} of ${ruleId} already has this value.`)
  }
}

export const color = (name: ColorValue["color"], percent = 100): ColorValue =>
  name === "transparent" ? { color: name } : { color: name, opacity: percent }
export const steps = (amount: number) => ({ amount, unit: "spacing" }) as const
export const pixels = (amount: number) => ({ amount, unit: "px" }) as const
