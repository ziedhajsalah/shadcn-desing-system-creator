import { convertHslToRgb } from "culori/fn"
import { MAX_CHROMA } from "./color"
import type { Color } from "./color"
import { fromSrgb } from "./srgb"

export interface Channel {
  readonly label: string
  /** The largest value, which is also 100%. Null for an angle. */
  readonly max: number | null
}

/** A way to write a colour in CSS: three channels and an optional opacity. */
export interface ColorFormat {
  readonly example: string
  readonly channels: readonly [Channel, Channel, Channel]
  readonly toColor: (
    first: number,
    second: number,
    third: number,
    alpha: number
  ) => Color
}

export const ALPHA: Channel = { label: "Opacity", max: 1 }
const HUE: Channel = { label: "Hue", max: null }

export const OKLCH: ColorFormat = {
  example: "oklch(0.42 0.18 266 / 50%)",
  channels: [
    { label: "Lightness", max: 1 },
    { label: "Chroma", max: MAX_CHROMA },
    HUE,
  ],
  toColor: (lightness, chroma, hue, alpha) => ({
    lightness,
    chroma,
    hue,
    alpha,
  }),
}

export const HSL: ColorFormat = {
  example: "hsl(226 71% 40% / 50%)",
  channels: [
    HUE,
    { label: "Saturation", max: 100 },
    { label: "Lightness", max: 100 },
  ],
  toColor: (hue, saturation, lightness, alpha) => {
    const { r, g, b } = convertHslToRgb({
      h: hue,
      s: saturation / 100,
      l: lightness / 100,
    })
    return fromSrgb({ red: r, green: g, blue: b }, alpha)
  },
}

const RGB: ColorFormat = {
  example: "rgb(30 64 175 / 50%)",
  channels: [
    { label: "Red", max: 255 },
    { label: "Green", max: 255 },
    { label: "Blue", max: 255 },
  ],
  toColor: (red, green, blue, alpha) =>
    fromSrgb({ red: red / 255, green: green / 255, blue: blue / 255 }, alpha),
}

/** By the name of the CSS function. A Map, so "constructor" finds nothing. */
export const COLOR_FORMATS: ReadonlyMap<string, ColorFormat> = new Map([
  ["oklch", OKLCH],
  ["hsl", HSL],
  ["hsla", HSL],
  ["rgb", RGB],
  ["rgba", RGB],
])
