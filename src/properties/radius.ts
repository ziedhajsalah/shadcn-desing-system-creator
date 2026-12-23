import { toPixels } from "@/domain/pixels"
import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { isStep } from "./utility/step-notation"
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
export type Radius =
  | {
      readonly step: RadiusStep
      /**
       * In pixels, for a small part that would look like a pill if the theme's
       * radius were large. Only the starting style has it. No control sets it.
       */
      readonly limit?: number
    }
  | { readonly pixels: number }

/** How shadcn writes a step with a limit: `[min(var(--radius-md),10px)]`. */
const LIMITED = /^\[min\(var\(--radius-([a-z\d]+)\),([^,()]+)\)\]$/

export const radius = createUtilityAdapter<Radius, "radius">({
  id: "radius",
  label: "Corner radius",
  kind: "radius",
  utility: "rounded",
  exampleValue: "none",
  notation: {
    read: (text) => {
      if (text === "") return { pixels: 4 }
      if (isStep(RADIUS_STEPS, text)) return { step: text }
      const pixels = readBracketPixels(text)
      return pixels === null ? readLimited(text) : { pixels }
    },
    write: (value) => {
      if ("pixels" in value) return writeBracketPixels(value.pixels)
      const { step, limit } = value
      return limit === undefined
        ? step
        : `[min(var(--radius-${step}),${limit}px)]`
    },
  },
  halves: ["rounded-t", "rounded-b"],
})

function readLimited(text: string): Radius | null {
  const [, step = "", length = ""] = LIMITED.exec(text) ?? []
  const limit = toPixels(length)
  // Tailwind has no variable for these two.
  const hasVariable =
    isStep(RADIUS_STEPS, step) && step !== "none" && step !== "full"
  return hasVariable && limit !== null && limit >= 0 ? { step, limit } : null
}
