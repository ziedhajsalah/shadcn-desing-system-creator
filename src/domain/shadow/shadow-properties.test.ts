import { describe, expect, it } from "vitest"
import { formatShadow } from "./format-shadow"
import { readShadow } from "./read-shadow"
import type { Shadow } from "./shadow"
import {
  hasOneColor,
  shadowBlur,
  shadowColor,
  shadowDistance,
  shadowOpacity,
  shadowSideways,
  shadowSpread,
} from "./shadow-properties"

function read(text: string): Shadow {
  const shadow = readShadow(text)
  if (!shadow.ok) throw new Error(`${text}: ${shadow.error.message}`)
  return shadow.value
}

/** The text as the app writes it. */
const written = (text: string) => formatShadow(read(text))

/** Tailwind's, which every style of shadcn starts with. */
const SM = "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)"
const MD = "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)"
const LG = "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)"
const XL = "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)"

/** Two lights, three colours, and different opacities. */
const UNUSUAL =
  "5px 5px 9px 1px #0003, inset -5px -4px 3px -2px #fff, 0 1px #f006"

const numbers = [
  ["distance", shadowDistance, [0, 4, 20, 48]],
  ["sideways", shadowSideways, [-24, 0, 5]],
  ["blur", shadowBlur, [0, 1, 25, 64]],
  ["spread", shadowSpread, [-16, 0, 3]],
  ["opacity", shadowOpacity, [0, 1, 10, 100]],
] as const

describe.each(numbers)("the %s of a shadow", (_, property, values) => {
  it.each([SM, MD, LG, XL, UNUSUAL, "0 0 #000"])(
    "is what was written last, for %s",
    (text) => {
      const start = read(text)
      for (const value of values) {
        expect(property.read(property.write(start, value, start))).toBe(value)
      }
    }
  )

  it.each([SM, MD, LG, XL, UNUSUAL])(
    "gives the starting shadow when it goes back in small steps, for %s",
    (text) => {
      const start = read(text)
      const steps = [...values, 7, 3, 2, 1, property.read(start)]
      let shadow = start
      for (const value of steps) {
        // As if it was saved and opened again after every step.
        shadow = read(formatShadow(property.write(shadow, value, start)))
      }
      expect(formatShadow(shadow)).toBe(written(text))
    }
  )

  it("does not give a shadow to a size without one", () => {
    expect(property.write([], 5, read(MD))).toEqual([])
    expect(property.read([])).toBe(0)
  })
})

describe("the layers", () => {
  const start = read(MD)
  const grey = "rgb(0 0 0 / 0.1)"

  it.each([
    [
      "keep their proportions",
      shadowDistance.write(start, 10, start),
      `0 10px 6px -1px ${grey}, 0 5px 4px -2px ${grey}`,
    ],
    [
      "fall in one direction when they start to move sideways",
      shadowSideways.write(start, -8, start),
      `-8px 4px 6px -1px ${grey}, -4px 2px 4px -2px ${grey}`,
    ],
    [
      "grow by the same amount",
      shadowSpread.write(start, 2, start),
      `0 4px 6px 2px ${grey}, 0 2px 4px 1px ${grey}`,
    ],
    [
      "keep apart lights that come from two sides",
      shadowDistance.write(read(UNUSUAL), 10, start),
      "5px 10px 9px 1px #0003, inset -5px -8px 3px -2px #fff, 0 2px #f006",
    ],
    [
      "are all the same if nothing says otherwise",
      shadowBlur.write(read("0 1px #000, 0 2px #000"), 8, []),
      "0 1px 8px #000, 0 2px 8px #000",
    ],
  ])("%s", (_, shadow, expected) => {
    expect(formatShadow(shadow)).toBe(written(expected))
  })
})

describe("the colour", () => {
  const start = read(MD)
  const blue = { lightness: 0.6, chroma: 0.2, hue: 260, alpha: 0.4 }

  it("is the same for every layer, with the given opacity", () => {
    const shadow = shadowColor.write(start, blue, start)

    expect(shadowColor.read(shadow)).toEqual(blue)
    expect(formatShadow(shadow)).toBe(
      "0 4px 6px -1px oklch(0.6 0.2 260 / 40%), 0 2px 4px -2px oklch(0.6 0.2 260 / 40%)"
    )
  })

  it("keeps a fainter layer fainter, also after it was invisible", () => {
    const soft = read("0 1px #0008, 0 9px #0004")
    const invisible = shadowColor.write(soft, { ...blue, alpha: 0 }, soft)
    const shadow = shadowColor.write(invisible, blue, soft)

    const [near, far] = shadow.map((layer) => layer.color.alpha)
    expect([near, far]).toEqual([0.4, 0.2])
  })
  it.each([
    ["one", MD, true],
    ["one with two opacities", "0 1px #0008, 0 9px #0004", true],
    ["two", "0 1px #000, 0 9px #111", false],
    ["none", "none", true],
  ])("knows a shadow with %s", (_, text, expected) => {
    expect(hasOneColor(read(text))).toBe(expected)
  })
})
