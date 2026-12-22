import { describe, expect, it } from "vitest"
import type { Color } from "./color"
import { clipToSrgb, fitsSrgb, toHex } from "./srgb"
import { createRandom, randomColor } from "./test-colors"

function oklch(lightness: number, chroma: number, hue: number): Color {
  return { lightness, chroma, hue, alpha: 1 }
}

describe("a colour outside sRGB", () => {
  // Read from a screenshot of Chromium 159 on an sRGB screen.
  it.each([
    [oklch(0.7, 0.35, 150), "#00d100"],
    [oklch(0.6, 0.35, 30), "#ff0000"],
    [oklch(0.5, 0.4, 264), "#1500ff"],
    [oklch(0.9, 0.3, 100), "#ffdb00"],
    // Full lightness is not always white, and none is not always black.
    [oklch(1, 0.2, 30), "#ffc6ac"],
    [oklch(0, 0.2, 30), "#080000"],
  ])("%o shows as %s", (color, hex) => {
    expect(fitsSrgb(color)).toBe(false)
    expect(toHex(color)).toBe(hex)
  })
})

it("shows opacity as two more digits", () => {
  expect(toHex({ ...oklch(1, 0, 0), alpha: 0.1 })).toBe("#ffffff1a")
})

it("clips a colour to the one that the screen already showed", () => {
  const random = createRandom()
  for (let run = 0; run < 5000; run++) {
    const color = randomColor(random)
    const clipped = clipToSrgb(color)
    expect(fitsSrgb(clipped)).toBe(true)
    expect(toHex(clipped)).toBe(toHex(color))
    expect(clipped.alpha).toBe(color.alpha)
  }
})
