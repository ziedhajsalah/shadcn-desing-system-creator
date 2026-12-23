import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import { FIXED_COLORS } from "@/properties/color"
import type { ColorValue } from "@/properties/color"
import { fractionToPercent } from "./percent"
import { splitAtSlash } from "./value-notation"
import type { ValueNotation } from "./value-notation"

const COLORS = [...COLOR_TOKEN_IDS, ...FIXED_COLORS]

/** The "primary/80" of `bg-primary/80` is a colour of the theme at 80%. */
export const colorNotation: ValueNotation<ColorValue> = {
  read: (text) => {
    if (text === "transparent") return { color: text }
    const [name, opacityText] = splitAtSlash(text)
    const color = COLORS.find((id) => id === name)
    const opacity = opacityText === null ? 100 : readOpacity(opacityText)
    return color === undefined || opacity === null ? null : { color, opacity }
  },

  write: (value) => {
    if (value.color === "transparent") return value.color
    const { color, opacity } = value
    if (opacity === 100) return color
    return `${color}/${isOpacityStep(opacity) ? opacity : `[${opacity}%]`}`
  },
}

/** In percent. "80", "[80%]" and "[0.8]" are the same. */
function readOpacity(text: string): number | null {
  const [, step, inBrackets, sign] =
    /^(?:(\d+(?:\.\d+)?)|\[(\d*\.?\d+)(%?)\])$/.exec(text) ?? []

  if (step !== undefined) {
    return isOpacityStep(Number(step)) ? inRange(Number(step)) : null
  }
  if (inBrackets === undefined) return null
  const number = Number(inBrackets)
  return inRange(sign === "%" ? number : fractionToPercent(number))
}

/** Tailwind knows `/2.5` and `/33.25`, but not `/33.3`. */
function isOpacityStep(percent: number): boolean {
  return Number.isInteger(percent * 4)
}

function inRange(percent: number): number | null {
  return percent <= 100 ? percent : null
}
