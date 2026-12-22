/** The size of 1rem, unless someone changes the text size in their browser. */
const PIXELS_PER_REM = 16

const LENGTH = /^([+-]?(?:\d+\.?\d*|\.\d+))(rem|px)$/i

/**
 * How many pixels a CSS length is, such as 10 for "0.625rem". Null for anything
 * but a plain length in rem or px, such as "calc(1rem + 2px)".
 */
export function toPixels(length: string): number | null {
  const text = length.trim()
  if (Number(text) === 0 && text !== "") return 0

  const [, amount, unit] = LENGTH.exec(text) ?? []
  if (amount === undefined || unit === undefined) return null
  const isRem = unit.toLowerCase() === "rem"
  return Number(amount) * (isRem ? PIXELS_PER_REM : 1)
}

/** A CSS length in rem, which follows the text size, such as "0.625rem". */
export function toRem(pixels: number): string {
  // Six decimals are exact for every hundredth of a pixel.
  return `${Number((pixels / PIXELS_PER_REM).toFixed(6))}rem`
}

/** The lengths that a control offers, in pixels. */
export interface PixelRange {
  readonly min: number
  readonly max: number
  /** The distance between two positions of a slider. */
  readonly step: number
}

/** The nearest length in the range, in whole hundredths of a pixel. */
export function toRange(pixels: number, { min, max }: PixelRange): number {
  const rounded = Math.round(pixels * 100) / 100
  return Math.min(Math.max(rounded, min), max)
}
