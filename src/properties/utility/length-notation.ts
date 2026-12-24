import { isSpacingStep } from "@/properties/length"
import type { Length } from "@/properties/length"
import { toPixels } from "@/domain/pixels"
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

/** For a CSS variable, where the "8" of `h-8` is "--spacing(8)". */
export const variableLengthNotation: ValueNotation<Length> = {
  read: (text) => {
    const amount = /^--spacing\((\d*\.?\d+)\)$/.exec(text)?.[1]
    if (amount !== undefined) return { amount: Number(amount), unit: "spacing" }
    const pixels = toPixels(text)
    return pixels === null || pixels < 0 ? null : { amount: pixels, unit: "px" }
  },

  write: ({ amount, unit }) =>
    unit === "spacing" ? `--spacing(${amount})` : `${amount}px`,
}
