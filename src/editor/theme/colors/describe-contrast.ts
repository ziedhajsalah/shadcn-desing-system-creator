import type { ContrastWarning } from "@/domain/color/contrast-warnings"
import { MIN_CONTRAST } from "@/domain/color/find-low-contrast"
import { colorLabel } from "./color-groups"

/** What is needed, such as "4.5:1". */
export const NEEDED = formatRatio(MIN_CONTRAST)

/** Rounded down, so that a ratio that is too low never looks high enough. */
export function formatRatio(ratio: number): string {
  return `${Math.floor(ratio * 100) / 100}:1`
}

/** Such as "Hard to read: 2 in light, 1 in dark", or null without warnings. */
export function summaryOf(
  warnings: ReadonlyArray<ContrastWarning>
): string | null {
  const counts = (["light", "dark"] as const).flatMap((scheme) => {
    const count = warnings.filter((warning) => warning.scheme === scheme).length
    return count > 0 ? `${count} in ${scheme}` : []
  })
  return counts.length > 0 ? `Hard to read: ${counts.join(", ")}` : null
}

/** The other backgrounds on which a text is too hard to read. */
export function otherBackgrounds({
  worst,
  others,
}: ContrastWarning): ReadonlyArray<string> {
  const ids = new Set(others.map(({ pair }) => pair.background))
  ids.delete(worst.pair.background)
  return [...ids].map(colorLabel)
}
