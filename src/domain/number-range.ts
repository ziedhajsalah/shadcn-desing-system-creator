/** The numbers that a control offers. */
export interface NumberRange {
  readonly min: number
  readonly max: number
  /** The distance between two positions of a slider. */
  readonly step: number
}

/** The nearest number in the range, in whole hundredths. */
export function toRange(value: number, { min, max }: NumberRange): number {
  const rounded = Math.round(value * 100) / 100
  return Math.min(Math.max(rounded, min), max)
}
