// "culori/fn" has the plain conversions. "culori" adds every colour space to a
// shared registry, which would make the bundle many times larger.
import {
  convertLabToLch,
  convertLchToLab,
  convertOklabToRgb,
  convertRgbToOklab,
} from "culori/fn"
import type { Color } from "./color"

/** Each from 0 to 1. */
export interface Srgb {
  readonly red: number
  readonly green: number
  readonly blue: number
}

export function fromSrgb({ red, green, blue }: Srgb, alpha: number): Color {
  const lab = convertRgbToOklab({ r: red, g: green, b: blue })
  const { l, c, h = 0 } = convertLabToLch(lab, "oklch")
  return { lightness: l, chroma: c, hue: h, alpha }
}

/**
 * What an sRGB screen shows, without the opacity. Browsers cut off each channel
 * that is out of range. They do not use the gentler method of the CSS spec.
 */
export function toSrgb(color: Color): Srgb {
  const { r, g, b } = convertOklabToRgb(toOklab(color))
  return { red: clip(r), green: clip(g), blue: clip(b) }
}

/**
 * How far off, in OKLab, a colour can be before people notice. Some of
 * Tailwind's colours, and so of shadcn's, are outside sRGB by up to 0.027.
 */
const VISIBLE_DIFFERENCE = 0.03

/** Whether an sRGB screen shows the colour, or one that looks the same. */
export function fitsSrgb(color: Color): boolean {
  const { red, green, blue } = toSrgb(color)
  const wanted = toOklab(color)
  const shown = convertRgbToOklab({ r: red, g: green, b: blue })
  const distance = Math.hypot(
    wanted.l - shown.l,
    wanted.a - shown.a,
    wanted.b - shown.b
  )
  return distance < VISIBLE_DIFFERENCE
}

/** The colour that an sRGB screen shows for this one. */
export function clipToSrgb(color: Color): Color {
  return fromSrgb(toSrgb(color), color.alpha)
}

/** What an sRGB screen shows, such as `#1e40af`, or `#1e40af80` if translucent. */
export function toHex(color: Color): string {
  const { red, green, blue } = toSrgb(color)
  const channels = [red, green, blue]
  if (color.alpha < 1) channels.push(color.alpha)
  return `#${channels.map(toHexByte).join("")}`
}

function toOklab({ lightness, chroma, hue }: Color) {
  return convertLchToLab({ l: lightness, c: chroma, h: hue })
}

function clip(channel: number): number {
  return Math.min(1, Math.max(0, channel))
}

function toHexByte(channel: number): string {
  return Math.round(channel * 255)
    .toString(16)
    .padStart(2, "0")
}
