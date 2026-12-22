import { describe, expect, it } from "vitest"
import { createRandom, randomColor } from "@/domain/color/test-colors"
import { formatForTheme, formatShadow } from "./format-shadow"
import { readShadow } from "./read-shadow"
import { MAX_LAYERS, MAX_LENGTH } from "./shadow"
import type { Shadow, ShadowLayer } from "./shadow"

function read(text: string): Shadow {
  const shadow = readShadow(text)
  if (!shadow.ok) throw new Error(`${text}: ${shadow.error.message}`)
  return shadow.value
}

const layer: ShadowLayer = {
  ...{ x: 0, y: 4, blur: 6, spread: -1 },
  color: { lightness: 0, chroma: 0, hue: 0, alpha: 0.1 },
  isInset: false,
}

it.each<[string, Shadow, string]>([
  ["one layer", [layer], "0 4px 6px -1px oklch(0 0 0 / 10%)"],
  [
    "more layers",
    [layer, { ...layer, y: 1 }],
    "0 4px 6px -1px oklch(0 0 0 / 10%), 0 1px 6px -1px oklch(0 0 0 / 10%)",
  ],
  [
    "an inset layer",
    [{ ...layer, isInset: true }],
    "inset 0 4px 6px -1px oklch(0 0 0 / 10%)",
  ],
  [
    "hundredths of a pixel, and never -0px",
    [{ ...layer, x: 1.005, y: 2 / 3, blur: 1e-7, spread: -0.001 }],
    "1px 0.67px 0 0 oklch(0 0 0 / 10%)",
  ],
  ["no shadow in a way that works in Tailwind's list", [], "0 0 #0000"],
])("writes %s", (_, shadow, expected) => {
  expect(formatShadow(shadow)).toBe(expected)
})

it("can read back what it wrote, and then writes the same", () => {
  const random = createRandom()
  const length = (from: number) => from + random() * (MAX_LENGTH - from)
  for (let run = 0; run < 5000; run++) {
    const shadow = Array.from(
      { length: Math.floor(random() * (MAX_LAYERS + 1)) },
      (): ShadowLayer => ({
        x: length(-MAX_LENGTH),
        y: length(-MAX_LENGTH),
        blur: length(0),
        spread: length(-MAX_LENGTH),
        color: randomColor(random),
        isInset: random() < 0.5,
      })
    )
    const text = formatShadow(shadow)
    expect(formatShadow(read(text))).toBe(text)
  }
})

describe("formatForTheme", () => {
  const start = "0 4px 6px -1px rgb(0 0 0 / 0.1)"

  it("gives the starting shadow its own text back", () => {
    expect(formatForTheme([layer], start)).toBe(start)
  })

  it("writes any other shadow in the app's format", () => {
    expect(formatForTheme([{ ...layer, y: 5 }], start)).toBe(
      "0 5px 6px -1px oklch(0 0 0 / 10%)"
    )
    expect(formatForTheme([], start)).toBe("0 0 #0000")
  })

  it("works when the starting text is not a shadow this app can read", () => {
    expect(formatForTheme([layer], "var(--other)")).toBe(formatShadow([layer]))
  })
})
