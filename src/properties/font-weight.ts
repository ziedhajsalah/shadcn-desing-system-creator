import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { createStepNotation } from "./utility/step-notation"

/** Tailwind's names for the weights, from thin to thick, and those for people. */
export const FONT_WEIGHTS = {
  thin: { label: "Thin", weight: 100 },
  extralight: { label: "Extra light", weight: 200 },
  light: { label: "Light", weight: 300 },
  normal: { label: "Regular", weight: 400 },
  medium: { label: "Medium", weight: 500 },
  semibold: { label: "Semi-bold", weight: 600 },
  bold: { label: "Bold", weight: 700 },
  extrabold: { label: "Extra bold", weight: 800 },
  black: { label: "Black", weight: 900 },
}

export type FontWeight = keyof typeof FONT_WEIGHTS

export const fontWeight = createUtilityAdapter<FontWeight, "font-weight">({
  id: "font-weight",
  label: "Font weight",
  kind: "font-weight",
  utility: "font",
  exampleValue: "bold",
  notation: createStepNotation(FONT_WEIGHTS),
})
