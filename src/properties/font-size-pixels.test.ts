import { describe, expect, it } from "vitest"
import { fontSizeToPixels, pixelsToFontSize } from "./font-size-pixels"

describe("pixelsToFontSize", () => {
  it("prefers a step, which has a line height", () => {
    expect(pixelsToFontSize(14, null)).toEqual({ step: "sm", lineHeight: null })
  })

  it("takes any other size as it is", () => {
    expect(pixelsToFontSize(13, null)).toEqual({ pixels: 13, lineHeight: null })
  })

  it("keeps the line height", () => {
    expect(pixelsToFontSize(16, "6")).toEqual({ step: "base", lineHeight: "6" })
  })
})

describe("fontSizeToPixels", () => {
  it("knows the size of a step", () => {
    expect(fontSizeToPixels({ step: "sm", lineHeight: null })).toBe(14)
    expect(fontSizeToPixels({ pixels: 12.8, lineHeight: null })).toBe(12.8)
  })
})
