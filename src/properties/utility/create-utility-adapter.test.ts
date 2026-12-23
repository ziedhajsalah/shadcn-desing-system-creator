import { describe, expect, it } from "vitest"
import { borderWidth } from "@/properties/border-width"
import { gap } from "@/properties/gap"
import { height } from "@/properties/height"
import { horizontalPadding } from "@/properties/horizontal-padding"
import type { Length } from "@/properties/length"
import { inDark } from "@/properties/property-adapter"
import type {
  CustomValue,
  PropertyAdapter,
  StateCondition,
} from "@/properties/property-adapter"
import { radius } from "@/properties/radius"
import type { Radius } from "@/properties/radius"
import { verticalPadding } from "@/properties/vertical-padding"

const DEFAULT = state([])
const HOVER = state(["hover"])

function state(
  modifiers: ReadonlyArray<string>,
  optional: ReadonlyArray<string> = []
): StateCondition {
  return { modifiers, optional, isDark: false }
}

const step = (amount: number): Length => ({ amount, unit: "spacing" })
const custom = (text: string) => ({ custom: text })

/** A class list, the value in it, and the list with a new value and without one. */
type Case<TValue> = readonly [
  classes: string,
  value: TValue | CustomValue | null,
  changed: string,
  removed: string,
]

function describeCases<TValue>(
  property: PropertyAdapter<TValue>,
  newValue: TValue,
  cases: ReadonlyArray<Case<TValue>>
) {
  describe(`${property.label} in several classes`, () => {
    it.each(cases)("%j", (classes, value, changed, removed) => {
      expect(property.read(classes, DEFAULT)).toEqual(value)
      expect(property.write(classes, DEFAULT, newValue)).toBe(changed)
      expect(property.write(classes, DEFAULT, null)).toBe(removed)
    })
  })
}

describeCases(height, step(11), [
  ["", null, "h-11", ""],
  ["w-4 h-8 p-2", step(8), "w-4 h-11 p-2", "w-4 p-2"],
  // No control can show these, but a new value can replace them.
  ["h-fit", custom("h-fit"), "h-11", ""],
  ["h-(--x)", custom("h-(--x)"), "h-11", ""],
  ["h-[calc(100%-1px)]", custom("h-[calc(100%-1px)]"), "h-11", ""],
  // Tailwind has no such steps, so it is not known what they would be.
  ["h-8.1", custom("h-8.1"), "h-11", ""],
  // The width stays as it is.
  ["size-8", step(8), "size-8 h-11", "w-8"],
  ["size-8 h-9", step(9), "size-8 h-11", "w-8"],
  ["size-8 h-9 w-7", step(9), "h-11 w-7", "w-7"],
  ["size-full", custom("h-full"), "size-full h-11", "w-full"],
  // The last one wins, as `cn` has it.
  ["h-9 size-8", step(8), "size-8 h-11", "w-8"],
  ["h-8 h-9", step(9), "h-11", ""],
  // Unless there is a "!".
  ["h-8! h-9", step(8), "h-11!", ""],
  ["!h-8", step(8), "!h-11", ""],
  // These are other properties.
  [
    "min-h-8 max-h-9 -mt-2",
    null,
    "min-h-8 max-h-9 -mt-2 h-11",
    "min-h-8 max-h-9 -mt-2",
  ],
  [
    "hover:h-8 [&_svg]:h-4",
    null,
    "hover:h-8 [&_svg]:h-4 h-11",
    "hover:h-8 [&_svg]:h-4",
  ],
])

describeCases(horizontalPadding, step(6), [
  ["p-4", step(4), "p-4 px-6", "py-4"],
  ["p-4 py-2", step(4), "px-6 py-2", "py-2"],
  ["p-4 px-5 py-2", step(5), "px-6 py-2", "py-2"],
  ["px-2 pr-4", custom("px-2 pr-4"), "px-6", ""],
  ["pr-2 pl-2.5", custom("pr-2 pl-2.5"), "px-6", ""],
  ["pr-4 px-2", step(2), "px-6", ""],
  ["pl-2 pr-2", step(2), "px-6", ""],
  ["pl-2", step(2), "pl-6", ""],
  // Tailwind does not know it, though `cn` takes it for a padding.
  ["-px-2", null, "-px-2 px-6", "-px-2"],
  ["p-4 pr-6", custom("px-4 pr-6"), "p-4 px-6", "py-4"],
  ["px-(--card-spacing)", custom("px-(--card-spacing)"), "px-6", ""],
])

describeCases(verticalPadding, step(6), [
  ["p-4", step(4), "p-4 py-6", "px-4"],
  ["pt-1 pb-2 px-3", custom("pt-1 pb-2"), "py-6 px-3", "px-3"],
])

describeCases(gap, step(6), [
  ["gap-2", step(2), "gap-6", ""],
  ["gap-x-2", step(2), "gap-x-6", ""],
  ["gap-x-2 gap-y-1", custom("gap-x-2 gap-y-1"), "gap-6", ""],
])

describeCases(borderWidth, 3, [
  ["border border-input", 1, "border-3 border-input", "border-input"],
  [
    "border-dashed border-red-500",
    null,
    "border-dashed border-red-500 border-3",
    "border-dashed border-red-500",
  ],
  ["border-2", 2, "border-3", ""],
  ["border-[0.5px]", 0.5, "border-3", ""],
  ["border-(length:--x)", custom("border-(length:--x)"), "border-3", ""],
  ["border-t", 1, "border-t-3", ""],
  [
    "border-t border-b-2",
    custom("border-t border-b-2"),
    "border-t-3 border-b-3",
    "",
  ],
  ["border-t-red-500", null, "border-t-red-500 border-3", "border-t-red-500"],
  ["border-0", 0, "border-3", ""],
])

describeCases<Radius>(radius, { step: "xl" }, [
  ["rounded-lg", { step: "lg" }, "rounded-xl", ""],
  ["rounded", { pixels: 4 }, "rounded-xl", ""],
  ["rounded-[0.5rem]", { pixels: 8 }, "rounded-xl", ""],
  ["rounded-t-lg", { step: "lg" }, "rounded-t-xl", ""],
  ["rounded-tl-lg", { step: "lg" }, "rounded-tl-xl", ""],
  ["rounded-t-lg rounded-b-lg", { step: "lg" }, "rounded-xl", ""],
  [
    "rounded-[min(var(--radius-md),10px)]",
    custom("rounded-[min(var(--radius-md),10px)]"),
    "rounded-xl",
    "",
  ],
])

describe("a value in a state", () => {
  const classes = "h-8 hover:h-9 hover:dark:h-10 dark:h-7"

  it.each([
    [
      "the default state",
      DEFAULT,
      step(8),
      "h-11 hover:h-9 hover:dark:h-10 dark:h-7",
    ],
    ["the state", HOVER, step(9), "h-8 hover:h-11 hover:dark:h-10 dark:h-7"],
    [
      "the state in dark mode",
      inDark(HOVER),
      step(10),
      "h-8 hover:h-9 hover:dark:h-11 dark:h-7",
    ],
    [
      "dark mode",
      inDark(DEFAULT),
      step(7),
      "h-8 hover:h-9 hover:dark:h-10 dark:h-11",
    ],
  ])("belongs to %s only", (_, where, value, written) => {
    expect(height.read(classes, where)).toEqual(value)
    expect(height.write(classes, where, step(11))).toBe(written)
  })

  it("starts with the modifiers of the state", () => {
    expect(height.write("h-8", HOVER, step(9))).toBe("h-8 hover:h-9")
    expect(height.write("h-8", inDark(HOVER), step(9))).toBe(
      "h-8 dark:hover:h-9"
    )
  })
})

describe("an optional modifier", () => {
  const usual = "data-[size=default]"
  const optional = [usual]

  it("is part of the state", () => {
    const classes = `h-7 ${usual}:h-8 data-[size=sm]:h-6`

    expect(height.read(classes, state([], optional))).toEqual(step(8))
    expect(height.write(classes, state([], optional), step(11))).toBe(
      `h-7 ${usual}:h-11 data-[size=sm]:h-6`
    )
    expect(height.write(classes, state([], optional), null)).toBe(
      "data-[size=sm]:h-6"
    )
  })

  it("is there for a new value if the usual look has it", () => {
    const hover = state(["hover"], optional)

    // Without it, the usual look would win over the new value.
    expect(height.write(`${usual}:h-8`, hover, step(9))).toBe(
      `${usual}:h-8 ${usual}:hover:h-9`
    )
    expect(height.write("h-8", hover, step(9))).toBe("h-8 hover:h-9")
  })
})

describe("the classes that a control shows", () => {
  it.each([
    ["h-8 w-4", height, [0]],
    ["h-7 h-8", height, [1]],
    ["h-fit", height, []],
    // The height is shown, but no control has the width.
    ["size-8", height, []],
    ["p-4", horizontalPadding, [0]],
    ["p-4 px-2", horizontalPadding, [1]],
    ["p-4 px-2", verticalPadding, [0]],
    ["pr-2 pl-3", horizontalPadding, []],
    ["border-t border-input", borderWidth, [0]],
  ])("in %j are the right ones", (classes, property, places) => {
    expect(property.findShown(classes, DEFAULT)).toEqual(places)
  })
})
