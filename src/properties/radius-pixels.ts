import { toPixels } from "@/domain/pixels"
import type { Radius, RadiusStep } from "./radius"

/** How many times the theme's radius a step is, as in `preview/theme.css`. */
export const RADIUS_FACTORS: Readonly<Partial<Record<RadiusStep, number>>> = {
  sm: 0.6,
  md: 0.8,
  lg: 1,
  xl: 1.4,
  "2xl": 1.8,
  "3xl": 2.2,
  "4xl": 2.6,
}

/**
 * How large it is with this theme's `--radius`. Null for a full circle, and if only
 * the browser knows how large the theme's radius is.
 */
export function radiusToPixels(
  value: Radius,
  themeRadius: string
): number | null {
  if ("pixels" in value) return value.pixels
  const pixels = stepToPixels(value.step, themeRadius)
  return pixels === null ? null : Math.min(pixels, value.limit ?? Infinity)
}

function stepToPixels(step: RadiusStep, themeRadius: string): number | null {
  if (step === "none") return 0
  // Tailwind's own size. shadcn's theme does not change it.
  if (step === "xs") return 2
  const factor = RADIUS_FACTORS[step]
  const radius = toPixels(themeRadius)
  if (factor === undefined || radius === null) return null
  return Math.round(factor * radius * 100) / 100
}
