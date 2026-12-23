import type { ClassList } from "./class-list"
import type {
  CustomValue,
  PropertyAdapter,
  StateCondition,
} from "./property-adapter"

/** The class lists of one element. A button has a base, a variant and a size. */
export interface ElementClasses {
  /** The list that is edited. */
  readonly own: ClassList
  /** The list that every variant and size has too. Null if there is none. */
  readonly base: ClassList | null
  /**
   * The lists of which the element has one, but not always the same one: those of
   * the sizes, if a variant is edited.
   */
  readonly varying: ReadonlyArray<ClassList>
}

export interface InheritedValue<TValue> {
  readonly value: TValue | CustomValue
  /** The same rule in the default state or in light mode, or the base. */
  readonly from: "default" | "light" | "base"
}

/**
 * What a part looks like in a state that its own rule has no value for. Null if
 * that is not certain: the browser decides, or one of the lists that vary.
 */
export function readInherited<TValue>(
  { read }: Pick<PropertyAdapter<TValue>, "read">,
  { own, base, varying }: ElementClasses,
  state: StateCondition
): InheritedValue<TValue> | null {
  for (const condition of listConditions(state)) {
    const value = read(own, condition)
    if (value !== null) return { value, from: nameOf(condition, state) }

    if (varying.some((classes) => read(classes, condition) !== null)) {
      return null
    }
    const baseValue = base === null ? null : read(base, condition)
    if (baseValue !== null) return { value: baseValue, from: "base" }
  }
  return null
}

/** What else is true in this state. The first ones win over the ones after them. */
function listConditions(state: StateCondition): ReadonlyArray<StateCondition> {
  const usual = { ...state, modifiers: [] }
  const states = state.modifiers.length > 0 ? [state, usual] : [state]
  return state.isDark
    ? [...states, ...states.map((one) => ({ ...one, isDark: false }))]
    : states
}

function nameOf(
  condition: StateCondition,
  state: StateCondition
): InheritedValue<unknown>["from"] {
  return condition.modifiers.length < state.modifiers.length
    ? "default"
    : "light"
}
