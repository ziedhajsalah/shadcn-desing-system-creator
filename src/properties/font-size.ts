import { toRem } from "@/domain/pixels"
import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { isStep } from "./utility/step-notation"
import { readBracketPixels, splitAtSlash } from "./utility/value-notation"

/** Tailwind's steps, from small to large, with their names for people. */
export const FONT_SIZE_STEPS = {
  xs: { label: "Extra small", pixels: 12 },
  sm: { label: "Small", pixels: 14 },
  base: { label: "Normal", pixels: 16 },
  lg: { label: "Large", pixels: 18 },
  xl: { label: "Extra large", pixels: 20 },
  "2xl": { label: "2× extra large", pixels: 24 },
  "3xl": { label: "3× extra large", pixels: 30 },
  "4xl": { label: "4× extra large", pixels: 36 },
  "5xl": { label: "5× extra large", pixels: 48 },
  "6xl": { label: "6× extra large", pixels: 60 },
  "7xl": { label: "7× extra large", pixels: 72 },
  "8xl": { label: "8× extra large", pixels: 96 },
  "9xl": { label: "9× extra large", pixels: 128 },
}

export type FontSizeStep = keyof typeof FONT_SIZE_STEPS

export type FontSize = (
  { readonly step: FontSizeStep } | { readonly pixels: number }
) & {
  /**
   * What someone wrote after the size, such as the "6" of `text-sm/6`. A control
   * keeps it when the size changes. Without it, a step has a line height of its
   * own, and a number of pixels has none.
   */
  readonly lineHeight: string | null
}

export const fontSize = createUtilityAdapter<FontSize, "font-size">({
  id: "font-size",
  label: "Font size",
  kind: "font-size",
  utility: "text",
  exampleValue: "sm",
  notation: {
    read: (text) => {
      const [size, lineHeight] = splitAtSlash(text)
      if (isStep(FONT_SIZE_STEPS, size)) return { step: size, lineHeight }
      const pixels = readBracketPixels(size)
      return pixels === null ? null : { pixels, lineHeight }
    },
    write: (value) => {
      // In rem, as the steps are, so that text grows with the browser's setting.
      const size = "step" in value ? value.step : `[${toRem(value.pixels)}]`
      return value.lineHeight === null ? size : `${size}/${value.lineHeight}`
    },
  },
})
