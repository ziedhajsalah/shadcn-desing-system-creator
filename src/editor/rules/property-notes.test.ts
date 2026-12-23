import { describe, expect, it } from "vitest"
import type { RuleId } from "@/domain/catalog"
import { borderWidth } from "@/properties/border-width"
import { fontSize } from "@/properties/font-size"
import { gap } from "@/properties/gap"
import { height } from "@/properties/height"
import { horizontalPadding } from "@/properties/horizontal-padding"
import type { AnyProperty } from "@/properties/property-groups"
import { radius } from "@/properties/radius"
import { statesOf } from "@/properties/states"
import { TEST_RULES } from "@/properties/test-rules"
import { verticalPadding } from "@/properties/vertical-padding"
import { findNote } from "./property-notes"

const states = statesOf("cn-button")
const [usual] = states
const hover = states.find(({ id }) => id === "hover") ?? usual
const small = statesOf("cn-card").find(({ id }) => id === "small") ?? usual

/** The note for a part with these classes, or with the ones of the catalog. */
function noteFor(
  property: AnyProperty,
  classes: string | null,
  state = usual,
  ruleId: RuleId = "cn-button"
) {
  const classesOf = (id: RuleId) =>
    id === ruleId && classes !== null
      ? classes
      : (TEST_RULES.find((rule) => rule.ruleId === id)?.classes ?? "")
  return findNote({ property, ruleId, state, classesOf })
}

describe("findNote", () => {
  it("says that a side with an icon has a padding of its own", () => {
    const withIcon = "px-2.5 has-data-[icon=inline-end]:pr-2"

    expect(noteFor(horizontalPadding, withIcon)?.text).toMatch(/icon/)
    expect(noteFor(horizontalPadding, withIcon, hover)).toBeNull()
    expect(noteFor(height, withIcon)).toBeNull()
    expect(noteFor(horizontalPadding, "px-2.5")).toBeNull()
  })

  it("says that a line around a part can be a ring", () => {
    expect(noteFor(borderWidth, "ring-1")?.text).toMatch(/ring/)
    expect(noteFor(borderWidth, "border ring-1")).toBeNull()
    expect(noteFor(borderWidth, "h-8")).toBeNull()
    expect(noteFor(borderWidth, "hover:ring-1", hover)).toBeNull()
  })

  it("says that a square part stays square", () => {
    expect(noteFor(height, "size-8")?.text).toMatch(/width follows/)
    expect(noteFor(height, "size-8", hover)?.text).toMatch(/width follows/)
    expect(noteFor(height, "size-8 w-10")).toBeNull()
    expect(noteFor(height, "h-8")).toBeNull()
  })

  it("leads to the spacing of the card, once in each part", () => {
    const noteIn = (part: string, property: AnyProperty, state = usual) =>
      noteFor(property, null, state, `cn-card-${part}`)

    for (const state of [usual, small]) {
      expect(noteIn("content", horizontalPadding, state)?.goTo?.ruleId).toBe(
        "cn-card"
      )
      expect(noteIn("content", verticalPadding, state)).toBeNull()
      expect(noteIn("footer", horizontalPadding, state)).toBeNull()
      expect(noteIn("footer", verticalPadding, state)?.goTo).toBeDefined()
      expect(noteIn("title", horizontalPadding, state)).toBeNull()
    }
    // There it is in the same panel.
    expect(noteFor(gap, null, usual, "cn-card")).toBeNull()
  })

  it("says that no control follows the spacing once it has its own", () => {
    const classes = "px-(--card-spacing) group-data-[size=sm]/card:px-2"
    const [, inSmall = usual] = statesOf("cn-card-content")

    expect(
      noteFor(horizontalPadding, classes, usual, "cn-card-content")
    ).not.toBeNull()
    expect(
      noteFor(horizontalPadding, classes, inSmall, "cn-card-content")
    ).toBeNull()
  })

  it("says where a card has corners and padding of its own", () => {
    const noteOf = (property: AnyProperty, classes: string | null) =>
      noteFor(property, classes, usual, "cn-card")

    // As in the starting style, there is nothing to see of this.
    expect(noteOf(radius, null)).toBeNull()
    expect(noteOf(radius, "rounded-none")?.text).toMatch(/footer/)
    expect(noteOf(verticalPadding, null)?.text).toMatch(/footer/)
    expect(noteOf(verticalPadding, "py-4")).toBeNull()
  })

  it("says that small screens have another font size", () => {
    expect(noteFor(fontSize, null, usual, "cn-input")?.text).toMatch(/768/)
    expect(noteFor(fontSize, "text-sm", usual, "cn-input")).toBeNull()
  })
})
