import { FONT_SIZE_STEPS } from "./font-size"
import type { FontSize, FontSizeStep } from "./font-size"

const STEPS = Object.entries(FONT_SIZE_STEPS) as ReadonlyArray<
  [FontSizeStep, (typeof FONT_SIZE_STEPS)[FontSizeStep]]
>

export function fontSizeToPixels(size: FontSize): number {
  return "step" in size ? FONT_SIZE_STEPS[size.step].pixels : size.pixels
}

/** A step if one has this size, because a step also has a fitting line height. */
export function pixelsToFontSize(
  pixels: number,
  lineHeight: string | null
): FontSize {
  const step = STEPS.find(([, candidate]) => candidate.pixels === pixels)
  return step ? { step: step[0], lineHeight } : { pixels, lineHeight }
}
