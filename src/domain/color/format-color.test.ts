import { expect, it } from "vitest"
import type { Color } from "./color"
import { formatColor } from "./format-color"
import { readColor } from "./read-color"
import { toHex } from "./srgb"
import { createRandom, randomColor, randomHex } from "./test-colors"

function read(text: string): Color {
  const color = readColor(text)
  if (!color.ok) throw new Error(`${text}: ${color.error.message}`)
  return color.value
}

const teal: Color = { lightness: 0.7, chroma: 0.1, hue: 200, alpha: 1 }

it.each<[string, Partial<Color>, string]>([
  ["as few decimals as it has", {}, "oklch(0.7 0.1 200)"],
  ["opacity in percent", { alpha: 0.1 }, "oklch(0.7 0.1 200 / 10%)"],
  ["an invisible colour", { alpha: 0 }, "oklch(0.7 0.1 200 / 0%)"],
  ["no opacity if it rounds to 100%", { alpha: 0.9999 }, "oklch(0.7 0.1 200)"],
  ["no hue for a grey", { chroma: 0.000001 }, "oklch(0.7 0 0)"],
  ["a full turn as 0", { hue: 359.9999 }, "oklch(0.7 0.1 0)"],
  ["black with its chroma", { lightness: 0 }, "oklch(0 0.1 200)"],
  ["no exponents", { lightness: 1e-7 }, "oklch(0 0.1 200)"],
])("writes %s", (_, change, expected) => {
  expect(formatColor({ ...teal, ...change })).toBe(expected)
})

it("does not change a text that it wrote", () => {
  const random = createRandom()
  for (let run = 0; run < 4_000; run++) {
    const text = formatColor(randomColor(random))
    expect(formatColor(read(text))).toBe(text)
  }
})

// With one decimal less for the chroma, about 1 in 2,000 of them would be
// another colour. All 16.7 million were tried once.
it("brings every hex colour back as the same hex colour", () => {
  const random = createRandom()
  const hexes = [
    ...["#000000", "#000001", "#ffffff", "#fffffe", "#0000ff", "#ffff00"],
    ...Array.from({ length: 8_000 }, () => randomHex(random)),
    ...Array.from({ length: 2_000 }, () => randomHex(random, 8)),
  ]
  for (const hex of hexes) {
    const expected = hex.replace(/^(#.{6})ff$/, "$1")
    expect(toHex(read(formatColor(read(hex))))).toBe(expected)
  }
})
