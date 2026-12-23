import { expect, it } from "vitest"
import type { Length } from "./length"
import { PROPERTIES } from "./property-groups"
import type { Radius } from "./radius"
import { describeProperty } from "./property-suite"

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
  { pixels: 10 },
]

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
    default:
      property satisfies never
  }
}

it("has a different id for every property", () => {
  const ids = PROPERTIES.map(({ id }) => id)

  expect(new Set(ids).size).toBe(ids.length)
})
