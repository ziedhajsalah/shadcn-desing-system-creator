import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import { FIXED_COLORS } from "@/properties/color"
import type { ColorValue } from "@/properties/color"
import { readOpacity, writeOpacity } from "./opacity-notation"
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
    return `${color}/${writeOpacity(opacity)}`
  },
}
