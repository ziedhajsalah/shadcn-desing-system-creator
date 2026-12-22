import { convertRgbToLrgb } from "culori/fn"
import type { Color } from "./color"
import { toSrgb } from "./srgb"
import type { Srgb } from "./srgb"

/** What a browser paints behind a page that is itself see-through. */
const WHITE: Srgb = { red: 1, green: 1, blue: 1 }

/**
 * WCAG 2's contrast ratio, from 1 to 21, as an sRGB screen shows the colours.
 *
 * `backgrounds` is what the text sits on, from the top down. Only a translucent
 * one lets the next one through. Do not round the result before comparing it:
 * 4.499 is below 4.5.
 */
export function contrastRatio(
  text: Color,
  ...backgrounds: ReadonlyArray<Color>
): number {
  const background = backgrounds.reduceRight(paintOver, WHITE)
  const first = luminance(background)
  const second = luminance(paintOver(background, text))
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05)
}

/** The way browsers blend: on the sRGB values, not on the light they stand for. */
function paintOver(below: Srgb, color: Color): Srgb {
  const above = toSrgb(color)
  const mix = (from: number, to: number) => from + (to - from) * color.alpha
  return {
    red: mix(below.red, above.red),
    green: mix(below.green, above.green),
    blue: mix(below.blue, above.blue),
  }
}

/** https://www.w3.org/TR/WCAG22/#dfn-relative-luminance */
function luminance({ red, green, blue }: Srgb): number {
  // Other contrast checkers see the whole numbers that reach the screen.
  const { r, g, b } = convertRgbToLrgb({
    r: Math.round(red * 255) / 255,
    g: Math.round(green * 255) / 255,
    b: Math.round(blue * 255) / 255,
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
