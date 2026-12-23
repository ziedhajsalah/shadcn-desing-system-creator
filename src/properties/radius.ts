import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { readBracketPixels, writeBracketPixels } from "./utility/value-notation"

/** The names of Tailwind's steps for people, from small to large. */
export const RADIUS_STEPS = {
  none: "None",
  xs: "Extra small",
  sm: "Small",
  md: "Medium",
  lg: "Large",
  xl: "Extra large",
  "2xl": "2× extra large",
  "3xl": "3× extra large",
  "4xl": "4× extra large",
  full: "Full",
}

export type RadiusStep = keyof typeof RADIUS_STEPS

/** From "sm" to "4xl", a step follows the theme's radius. */
export type Radius = { readonly step: RadiusStep } | { readonly pixels: number }

export const radius = createUtilityAdapter<Radius, "radius">({
  id: "radius",
  label: "Corner radius",
  kind: "radius",
  utility: "rounded",
  exampleValue: "none",
  notation: {
    read: (text) => {
      if (text === "") return { pixels: 4 }
      if (isRadiusStep(text)) return { step: text }
      const pixels = readBracketPixels(text)
      return pixels === null ? null : { pixels }
    },
    write: (value) =>
      "step" in value ? value.step : writeBracketPixels(value.pixels),
  },
  halves: ["rounded-t", "rounded-b"],
})

function isRadiusStep(text: string): text is RadiusStep {
  return Object.hasOwn(RADIUS_STEPS, text)
}
