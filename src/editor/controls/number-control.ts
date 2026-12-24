import type { NumberRange } from "@/domain/number-range"

/** What a control for one number needs, whatever it looks like. */
export interface NumberControlProps {
  /** Null when the value is not a number that the control can show. */
  readonly value: number | null
  readonly range: NumberRange
  /** Called for every step of a drag, always with a number in the range. */
  readonly onChange: (value: number) => void
  /** Called when the person is done. It can come without a change before it. */
  readonly onChangeEnd: () => void
}

export interface Unit {
  readonly symbol: string
  /** For screen readers. */
  readonly name: string
}

export const PIXELS: Unit = { symbol: "px", name: "pixels" }
export const PERCENT: Unit = { symbol: "%", name: "percent" }

/** The steps of the arrow keys, in the way of Base UI's props. */
export function keySteps({ min, max, step }: NumberRange) {
  return { min, max, step, largeStep: step * 4 }
}

/**
 * For `onValueCommitted`: an arrow key commits on every repeat, and holding it
 * down is one change. It ends at key up.
 */
export function unlessKeyboard(end: () => void) {
  return (_: unknown, { reason }: { readonly reason: string }) => {
    if (reason !== "keyboard") end()
  }
}
