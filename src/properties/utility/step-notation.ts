import type { ValueNotation } from "./value-notation"

/** For values that are the names in a table, such as the "bold" of `font-bold`. */
export function createStepNotation<TStep extends string>(
  steps: Readonly<Record<TStep, unknown>>
): ValueNotation<TStep> {
  return {
    read: (text) => (isStep(steps, text) ? text : null),
    write: (step) => step,
  }
}

export function isStep<TStep extends string>(
  steps: Readonly<Record<TStep, unknown>>,
  text: string
): text is TStep {
  return Object.hasOwn(steps, text)
}
