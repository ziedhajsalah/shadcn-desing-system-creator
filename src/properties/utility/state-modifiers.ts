import type { StateCondition } from "@/properties/property-adapter"

/**
 * The modifiers that a class about this state can have. The first ones win over
 * the ones after them.
 */
export function listModifiers(
  state: StateCondition
): ReadonlyArray<ReadonlyArray<string>> {
  return [
    ...state.optional.map((modifier) => withOptional(state, modifier)),
    withOptional(state),
  ]
}

/** In the order in which shadcn writes them. */
export function withOptional(
  { modifiers, isDark }: StateCondition,
  optional?: string
): ReadonlyArray<string> {
  return [
    ...(isDark ? ["dark"] : []),
    ...(optional === undefined ? [] : [optional]),
    ...modifiers,
  ]
}

/** What else is true in this state. The first ones win over the ones after them. */
export function listConditions(
  state: StateCondition
): ReadonlyArray<StateCondition> {
  const usual = { ...state, modifiers: [] }
  const states = state.modifiers.length > 0 ? [state, usual] : [state]
  return state.isDark
    ? [...states, ...states.map((one) => ({ ...one, isDark: false }))]
    : states
}
