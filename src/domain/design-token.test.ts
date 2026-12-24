import { describe, expect, it } from "vitest"
import { formatColor } from "@/domain/color/format-color"
import { createRandom, randomColor } from "@/domain/color/test-colors"
import { colorToken, fontToken, lengthToken } from "@/domain/design-token"
import { testCatalog } from "@/domain/test-catalog"

describe("colorToken", () => {
  it("has the red, green and blue of a colour", () => {
    expect(colorToken("#ff8000")).toEqual({
      $type: "color",
      $value: {
        colorSpace: "srgb",
        // 128 of 255
        components: [1, 0.502, 0],
        alpha: 1,
        hex: "#ff8000",
      },
    })
  })

  // Figma would read eight digits as another colour, or not at all.
  it("has the opacity apart from the hex code", () => {
    expect(colorToken("oklch(1 0 0 / 10%)")?.$value).toEqual({
      colorSpace: "srgb",
      components: [1, 1, 1],
      alpha: 0.1,
      hex: "#ffffff",
    })
  })

  // The hex code is from a screenshot. See color/srgb.test.ts.
  it("has what a screen shows for a colour outside sRGB", () => {
    expect(colorToken("oklch(0.7 0.35 150)")?.$value).toMatchObject({
      components: [0, 0.8196, 0],
      hex: "#00d100",
    })
  })

  it("has the same colour in its components and its hex code", () => {
    const random = createRandom()
    for (let run = 0; run < 2000; run++) {
      const token = colorToken(formatColor(randomColor(random)))
      if (token?.$type !== "color") throw new Error("Not a colour.")

      const { components, hex } = token.$value
      const bytes = components.map((component) => component * 255)
      expect(`#${bytes.map(toHexDigits).join("")}`).toBe(hex)
    }
  })

  it("is null for a value that is no colour", () => {
    expect(colorToken("var(--primary)")).toBeNull()
  })
})

describe("lengthToken", () => {
  it.each([
    ["0.625rem", 10],
    ["0.6875rem", 11],
    ["0.28125rem", 4.5],
    ["12px", 12],
    ["0", 0],
    // 5.3328000000000001 without rounding
    ["0.3333rem", 5.3328],
  ])("is in pixels: %s", (css, value) => {
    expect(lengthToken(css)).toEqual({
      $type: "dimension",
      $value: { value, unit: "px" },
    })
  })

  it("is null for a value that has no fixed size", () => {
    expect(lengthToken("calc(1rem + 2px)")).toBeNull()
  })
})

describe("fontToken", () => {
  it("is the name of the font, without the ones that CSS falls back on", () => {
    expect(fontToken("Lora, serif", testCatalog.fonts)).toEqual({
      $type: "fontFamily",
      $value: "Lora",
    })
  })

  it("is null for a list of system fonts", () => {
    const css = "ui-monospace, Menlo, monospace"
    expect(fontToken(css, testCatalog.fonts)).toBeNull()
  })
})

function toHexDigits(byte: number): string {
  return Math.round(byte).toString(16).padStart(2, "0")
}
