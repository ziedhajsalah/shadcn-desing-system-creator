import type { CatalogFont } from "@/domain/catalog"
import { readColor } from "@/domain/color/read-color"
import { toHex, toSrgb } from "@/domain/color/srgb"
import { readFontChoice } from "@/domain/font-choice"
import { toPixels } from "@/domain/pixels"

/**
 * A value in the Design Tokens format (designtokens.org/TR/2025.10), in the few
 * forms that Figma imports: sRGB for colours, px for lengths, and one font name.
 */
export type DesignToken =
  | { readonly $type: "color"; readonly $value: SrgbValue }
  | { readonly $type: "dimension"; readonly $value: PixelValue }
  | { readonly $type: "fontFamily"; readonly $value: string }

interface SrgbValue {
  readonly colorSpace: "srgb"
  /** Red, green and blue, from 0 to 1. */
  readonly components: ReadonlyArray<number>
  readonly alpha: number
  /** Always six digits: the format has the opacity only in `alpha`. */
  readonly hex: string
}

interface PixelValue {
  readonly value: number
  readonly unit: "px"
}

/** What an sRGB screen shows for a CSS colour. Null if it cannot be read. */
export function colorToken(css: string): DesignToken | null {
  const color = readColor(css)
  if (!color.ok) return null

  const { red, green, blue } = toSrgb(color.value)
  return {
    $type: "color",
    $value: {
      colorSpace: "srgb",
      components: [red, green, blue].map(toComponent),
      alpha: round(color.value.alpha),
      hex: toHex({ ...color.value, alpha: 1 }),
    },
  }
}

/** Null for anything but a plain length, such as "calc(1rem + 2px)". */
export function lengthToken(css: string): DesignToken | null {
  const pixels = toPixels(css)
  if (pixels === null) return null
  return { $type: "dimension", $value: { value: round(pixels), unit: "px" } }
}

/**
 * The name that people pick a font by, in Figma too. The value in CSS can have
 * another one: "Geist Variable" is only what the npm package calls Geist.
 *
 * Null for a value that is no single font, such as a list of system fonts.
 */
export function fontToken(
  css: string,
  fonts: ReadonlyArray<CatalogFont>
): DesignToken | null {
  const choice = readFontChoice(css, fonts)
  if (choice.kind !== "catalog") return null
  return { $type: "fontFamily", $value: choice.font.label }
}

/** One of the 256 steps of a screen, so that it is the same colour as `hex`. */
function toComponent(channel: number): number {
  return round(Math.round(channel * 255) / 255)
}

function round(value: number): number {
  return Number(value.toFixed(4))
}
