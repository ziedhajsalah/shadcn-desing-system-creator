import { expect, it } from "vitest"
import type { ColorValue } from "./color"
import type { FontSize } from "./font-size"
import type { FontWeight } from "./font-weight"
import type { Length } from "./length"
import { PROPERTIES } from "./property-groups"
import type { Radius } from "./radius"
import { describeProperty } from "./property-suite"
import type { ShadowStep } from "./shadow"

const LENGTHS: ReadonlyArray<Length> = [
  { amount: 0, unit: "spacing" },
  { amount: 7.25, unit: "spacing" },
  { amount: 1, unit: "px" },
  { amount: 30.5, unit: "px" },
]
const PIXELS = [0, 1, 2, 1.5]
const RADII: ReadonlyArray<Radius> = [
  { step: "none" },
  { step: "2xl" },
  { step: "full" },
  { step: "md", limit: 10 },
  { pixels: 10 },
]
const COLORS: ReadonlyArray<ColorValue> = [
  { color: "primary", opacity: 100 },
  { color: "chart-1", opacity: 33.3 },
  { color: "black", opacity: 0 },
  { color: "transparent" },
]
const FONT_SIZES: ReadonlyArray<FontSize> = [
  { step: "base", lineHeight: null },
  { step: "2xl", lineHeight: "6" },
  { pixels: 13.5, lineHeight: null },
]
const FONT_WEIGHTS: ReadonlyArray<FontWeight> = ["normal", "bold"]
const PERCENTAGES = [-2.5, 0, 2.9]
const OPACITIES = [0, 33.3, 50, 100]
const SHADOWS: ReadonlyArray<ShadowStep> = ["none", "xl"]

for (const property of PROPERTIES) {
  switch (property.kind) {
    case "length":
      describeProperty(property, LENGTHS)
      break
    case "pixels":
      describeProperty(property, PIXELS)
      break
    case "radius":
      describeProperty(property, RADII)
      break
    case "color":
      describeProperty(property, COLORS)
      break
    case "font-size":
      describeProperty(property, FONT_SIZES)
      break
    case "font-weight":
      describeProperty(property, FONT_WEIGHTS)
      break
    case "percent":
      describeProperty(property, PERCENTAGES)
      break
    case "opacity":
      describeProperty(property, OPACITIES)
      break
    case "shadow":
      describeProperty(property, SHADOWS)
      break
    default:
      property satisfies never
  }
}

it("has a different id for every property", () => {
  const ids = PROPERTIES.map(({ id }) => id)

  expect(new Set(ids).size).toBe(ids.length)
})
