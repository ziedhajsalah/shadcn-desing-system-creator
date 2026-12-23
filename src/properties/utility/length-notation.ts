import { isSpacingStep } from "@/properties/length"
import type { Length } from "@/properties/length"
import { readBracketPixels, writeBracketPixels } from "./value-notation"
import type { ValueNotation } from "./value-notation"

/** The "8" of `h-8` is on the scale, "[30px]" is not, and "px" is one pixel. */
export const lengthNotation: ValueNotation<Length> = {
  read: (text) => {
    if (text === "px") return { amount: 1, unit: "px" }
    if (/^\d+(\.\d+)?$/.test(text)) {
      const amount = Number(text)
      return isSpacingStep(amount) ? { amount, unit: "spacing" } : null
    }
    const pixels = readBracketPixels(text)
    return pixels === null ? null : { amount: pixels, unit: "px" }
  },

  write: ({ amount, unit }) => {
    if (unit === "spacing") return String(amount)
    return amount === 1 ? "px" : writeBracketPixels(amount)
  },
}
