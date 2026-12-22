import { formatColor } from "@/domain/color/format-color"
import { readShadow } from "./read-shadow"
import { NO_SHADOW } from "./shadow"
import type { Shadow, ShadowLayer } from "./shadow"

/**
 * The one way this app writes a shadow, such as
 * `0 4px 6px -1px oklch(0 0 0 / 10%)`, with a comma between layers.
 */
export function formatShadow(shadow: Shadow): string {
  return shadow.length === 0 ? NO_SHADOW : shadow.map(formatLayer).join(", ")
}

/**
 * The text to store in a theme. shadcn writes the same shadow in another way, so
 * a shadow that is the starting one again gets the starting text back. Then it no
 * longer counts as an edit.
 */
export function formatForTheme(shadow: Shadow, startValue: string): string {
  const text = formatShadow(shadow)
  const start = readShadow(startValue)
  return start.ok && formatShadow(start.value) === text ? startValue : text
}

function formatLayer({
  x,
  y,
  blur,
  spread,
  color,
  isInset,
}: ShadowLayer): string {
  const lengths = [x, y, blur, spread].map(formatLength).join(" ")
  return `${isInset ? "inset " : ""}${lengths} ${formatColor(color)}`
}

function formatLength(pixels: number): string {
  const rounded = Number(pixels.toFixed(2))
  return rounded === 0 ? "0" : `${rounded}px`
}
