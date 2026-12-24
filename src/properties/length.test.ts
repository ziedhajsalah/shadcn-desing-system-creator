import { describe, expect, it } from "vitest"
import { lengthToPixels, pixelsToLength } from "./length"
import type { Length } from "./length"

const step = (amount: number): Length => ({ amount, unit: "spacing" })
const px = (amount: number): Length => ({ amount, unit: "px" })

describe("lengthToPixels", () => {
  it.each([
    [step(11), "0.25rem", 44],
    [step(2.5), "0.25rem", 10],
    [step(11), "5px", 55],
    [step(11), "0", 0],
    [px(30), "5px", 30],
    [step(11), "calc(1rem / 4)", null],
    [px(30), "calc(1rem / 4)", 30],
  ])("%j is, with a spacing of %s, %s pixels", (length, spacing, pixels) => {
    expect(lengthToPixels(length, spacing)).toBe(pixels)
  })
})

describe("pixelsToLength", () => {
  it.each([
    ["a step of the scale", 44, "0.25rem", step(11)],
    ["a quarter of a step", 29, "0.25rem", step(7.25)],
    ["no space", 0, "0.25rem", step(0)],
    ["nothing between the steps", 44.5, "0.25rem", px(44.5)],
    ["one pixel, which is a line", 1, "0.25rem", px(1)],
    ["a step of the spacing now", 45, "5px", step(9)],
    ["no step of the spacing now", 44, "5px", px(44)],
    ["a step that is not exact", 40.7, "3.7px", step(11)],
    ["a fixed size without a known spacing", 44, "calc(1rem / 4)", px(44)],
    ["a fixed size without any spacing", 44, "0", px(44)],
  ])("writes %s", (_, pixels, spacing, length) => {
    expect(pixelsToLength(pixels, spacing)).toEqual(length)
  })

  it("shows what was typed, whatever the spacing", () => {
    for (const spacing of ["0.25rem", "0.22rem", "3.7px", "5px"]) {
      for (let pixels = 0; pixels <= 100; pixels += 0.5) {
        const length = pixelsToLength(pixels, spacing)
        expect(lengthToPixels(length, spacing)).toBe(pixels)
      }
    }
  })
})
