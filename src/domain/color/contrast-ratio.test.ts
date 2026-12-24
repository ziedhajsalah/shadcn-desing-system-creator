import { parse, wcagContrast } from "culori"
import { describe, expect, it } from "vitest"
import type { Color } from "./color"
import { contrastRatio } from "./contrast-ratio"
import { readColor } from "./read-color"
import { createRandom, randomHex } from "./test-colors"

function read(text: string): Color {
  const color = readColor(text)
  if (!color.ok) throw new Error(`${text}: ${color.error.message}`)
  return color.value
}

function ratio(text: string, ...backgrounds: ReadonlyArray<string>): number {
  return contrastRatio(read(text), ...backgrounds.map(read))
}

// https://webaim.org/articles/contrast/
it.each([
  ["#000000", 21, 1],
  ["#ff0000", 4, 1],
  ["#00ff00", 1.4, 1],
  ["#0000ff", 8.6, 1],
  ["#2e2e2e", 13.6, 1],
  ["#0079ad", 4.8, 1],
  ["#777777", 4.47, 1.5],
  ["#ffffff", 1, 5],
])("%s on white is %s:1", (color, expected, decimals) => {
  expect(ratio(color, "#ffffff")).toBeCloseTo(expected, decimals)
})

it("does not depend on which of the two is the text", () => {
  expect(ratio("#ffffff", "#1e40af")).toBe(ratio("#1e40af", "#ffffff"))
})

it("agrees with culori on random colours", () => {
  const random = createRandom()
  for (let run = 0; run < 5000; run++) {
    const [text, background] = [randomHex(random), randomHex(random)]
    const expected = wcagContrast(parse(text) ?? "", parse(background) ?? "")
    expect(ratio(text, background)).toBeCloseTo(expected, 8)
  }
})

describe("a translucent colour", () => {
  it("as text is blended with its background", () => {
    // Black at 60% on white is #666666.
    expect(ratio("rgb(0 0 0 / 60%)", "#fff")).toBe(ratio("#666666", "#fff"))
  })

  it("as background is blended with what is behind it", () => {
    // White at 20% on black is #333333. The text is not see-through.
    const solid = ratio("#fff", "#333333")
    expect(ratio("#fff", "rgb(255 255 255 / 20%)", "#000")).toBe(solid)
  })

  it("as both is blended from the bottom up", () => {
    // White at 20% on black is #333333, and red at 40% on that is #851f1f.
    const solid = ratio("#851f1f", "#333333")
    expect(ratio("rgb(255 0 0 / 40%)", "rgb(255 255 255 / 20%)", "#000")).toBe(
      solid
    )
  })

  it("at the bottom shows the white of an empty page", () => {
    expect(ratio("#000", "rgb(0 0 0 / 0%)")).toBe(21)
  })
})

it("compares what an sRGB screen shows for a colour outside sRGB", () => {
  expect(ratio("oklch(0.7 0.35 150)", "#fff")).toBe(ratio("#00d100", "#fff"))
})
