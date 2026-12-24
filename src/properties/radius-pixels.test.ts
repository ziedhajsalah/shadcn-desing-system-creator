import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import type { Radius } from "./radius"
import { RADIUS_FACTORS, radiusToPixels } from "./radius-pixels"

describe("radiusToPixels", () => {
  it.each<[Radius, number | null]>([
    [{ step: "none" }, 0],
    [{ step: "xs" }, 2],
    [{ step: "sm" }, 6],
    [{ step: "lg" }, 10],
    [{ step: "4xl" }, 26],
    [{ step: "full" }, null],
    [{ step: "md", limit: 12 }, 8],
    [{ step: "md", limit: 5 }, 5],
    [{ pixels: 7 }, 7],
  ])("knows the size of %j", (radius, pixels) => {
    expect(radiusToPixels(radius, "0.625rem")).toBe(pixels)
  })

  it("does not guess when the theme calculates its radius", () => {
    expect(radiusToPixels({ step: "lg" }, "calc(1rem - 2px)")).toBeNull()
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
