import { describe, expect, it } from "vitest"
import { toPixels, toRem } from "@/domain/pixels"

describe("toPixels", () => {
  it.each([
    ["0.625rem", 10],
    [".25rem", 4],
    ["5px", 5],
    ["1.5PX", 1.5],
    [" 1rem ", 16],
    ["0", 0],
    ["0rem", 0],
    ["-1px", -1],
  ])("reads %j", (length, pixels) => {
    expect(toPixels(length)).toBe(pixels)
  })

  it.each(["", "5", "1em", "50%", "calc(1rem + 2px)", "var(--x)", "1rem 2rem"])(
    "does not guess what %j is",
    (length) => {
      expect(toPixels(length)).toBeNull()
    }
  )
})

describe("toRem", () => {
  it("writes the starting values the way shadcn does", () => {
    expect(toRem(10)).toBe("0.625rem")
    expect(toRem(4)).toBe("0.25rem")
    expect(toRem(0)).toBe("0rem")
  })

  it("keeps every hundredth of a pixel", () => {
    for (let hundredths = 0; hundredths <= 3200; hundredths++) {
      const pixels = hundredths / 100
      expect(toPixels(toRem(pixels))).toBe(pixels)
    }
  })
})
