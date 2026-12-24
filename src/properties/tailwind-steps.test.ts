import tailwindTheme from "tailwindcss/theme.css?raw"
import { describe, expect, it } from "vitest"
import { toPixels } from "@/domain/pixels"
import { FONT_SIZE_STEPS } from "./font-size"
import { FONT_WEIGHTS } from "./font-weight"
import { letterSpacing } from "./letter-spacing"

// The controls show these numbers, so they have to be those of Tailwind.

/** Such as ["sm", "0.875rem"] for `--text-sm: 0.875rem`. */
function findSteps(name: string): ReadonlyArray<readonly [string, string]> {
  const lines = tailwindTheme.matchAll(/^ {2}--([a-z\d-]+): (.+);$/gm)
  return Array.from(lines, ([, id = "", value = ""]) => [id, value] as const)
    .filter(([id]) => id.startsWith(`${name}-`) && !id.includes("--"))
    .map(([id, value]) => [id.slice(name.length + 1), value] as const)
    .filter(([id]) => !id.startsWith("shadow-"))
}

describe("Tailwind's steps", () => {
  it("are all there for the font size", () => {
    const sizes = Object.entries(FONT_SIZE_STEPS)

    expect(sizes.map(([step, { pixels }]) => [step, pixels])).toEqual(
      findSteps("text").map(([step, size]) => [step, toPixels(size)])
    )
  })

  it("are all there for the font weight", () => {
    const weights = Object.entries(FONT_WEIGHTS)

    expect(weights.map(([step, { weight }]) => [step, weight])).toEqual(
      findSteps("font-weight").map(([step, weight]) => [step, Number(weight)])
    )
  })

  it("are all there for the letter spacing", () => {
    const steps = findSteps("tracking")
    expect(steps).toHaveLength(6)

    const state = { modifiers: [], optional: [], isDark: false }
    for (const [step, em] of steps) {
      const percent = Number.parseFloat(em) * 100
      expect(letterSpacing.read(`tracking-${step}`, state)).toBe(percent)
      expect(letterSpacing.write("", state, percent)).toBe(`tracking-${step}`)
    }
  })
})
