import { toPixels } from "@/domain/pixels"

/** A size, a padding or a gap. */
export interface Length {
  readonly amount: number
  /** `spacing` is a step of Tailwind's scale. The theme says how large it is. */
  readonly unit: "spacing" | "px"
}

/**
 * Takes the theme's `--spacing`. Null if that is not a plain length, so that only
 * the browser knows.
 */
export function lengthToPixels(
  { amount, unit }: Length,
  spacing: string
): number | null {
  if (unit === "px") return amount
  const step = toPixels(spacing)
  return step === null ? null : round(amount * step)
}

/**
 * A step of the scale if this theme has one of exactly this size, because the
 * style is made of those: they follow the theme's spacing. Any other size stays
 * as it is, whatever the theme does. So does 1px, which is a line and no space.
 */
export function pixelsToLength(pixels: number, spacing: string): Length {
  const step = toPixels(spacing)
  if (step && pixels !== 1) {
    const amount = Math.round((pixels / step) * 4) / 4
    if (round(amount * step) === round(pixels)) {
      return { amount, unit: "spacing" }
    }
  }
  return { amount: pixels, unit: "px" }
}

/** Tailwind has steps of a quarter: it knows `h-1.25`, but not `h-1.2`. */
export function isSpacingStep(amount: number): boolean {
  return Number.isInteger(amount * 4)
}

/** To hundredths of a pixel, as precise as the controls are. */
function round(pixels: number): number {
  return Math.round(pixels * 100) / 100
}
