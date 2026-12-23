import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { fractionToPercent, percentToFraction } from "./utility/percent"

/** Tailwind's names for some percentages. */
const STEPS: ReadonlyMap<string, number> = new Map([
  ["tighter", -5],
  ["tight", -2.5],
  ["normal", 0],
  ["wide", 2.5],
  ["wider", 5],
  ["widest", 10],
])

/** In percent of the font size, as in Figma. */
export const letterSpacing = createUtilityAdapter<number, "percent">({
  id: "letter-spacing",
  label: "Letter spacing",
  kind: "percent",
  utility: "tracking",
  exampleValue: "normal",
  notation: {
    read: (text) => {
      const em = /^\[(-?\d*\.?\d+)em\]$/.exec(text)?.[1]
      return em === undefined
        ? (STEPS.get(text) ?? null)
        : fractionToPercent(Number(em))
    },
    write: (percent) => {
      const step = [...STEPS].find(([, value]) => value === percent)
      return step ? step[0] : `[${percentToFraction(percent)}em]`
    },
  },
})
