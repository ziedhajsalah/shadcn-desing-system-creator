import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { RADIUS_FACTORS, radiusToPixels } from "./radius-pixels"

describe("radiusToPixels", () => {
  it.each([
    ["none", 0],
    ["xs", 2],
    ["sm", 6],
    ["lg", 10],
    ["4xl", 26],
    ["full", null],
  ] as const)("knows the size of %s", (step, pixels) => {
    expect(radiusToPixels(step, "0.625rem")).toBe(pixels)
  })

  it("does not guess when the theme calculates its radius", () => {
    expect(radiusToPixels("lg", "calc(1rem - 2px)")).toBeNull()
  })

  it("has the sizes of shadcn's theme", () => {
    const css = readFileSync("src/preview/theme.css", "utf8")

    for (const [step, factor] of Object.entries(RADIUS_FACTORS)) {
      const size =
        factor === 1 ? "var(--radius)" : `calc(var(--radius) * ${factor})`
      expect(css).toContain(`--radius-${step}: ${size};`)
    }
  })
})
