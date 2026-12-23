import { readBracketPixels, writeBracketPixels } from "./value-notation"
import type { ValueNotation } from "./value-notation"

/**
 * The width of a line in pixels. The theme's spacing has no part in it: `border`
 * is 1px, and `border-2` is always 2px.
 */
export const lineWidthNotation: ValueNotation<number> = {
  read: (text) => {
    if (text === "") return 1
    return /^\d+$/.test(text) ? Number(text) : readBracketPixels(text)
  },

  write: (pixels) => {
    if (pixels === 1) return ""
    return Number.isInteger(pixels)
      ? String(pixels)
      : writeBracketPixels(pixels)
  },
}
