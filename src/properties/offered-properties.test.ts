import { describe, expect, it } from "vitest"
import { cardSpacing } from "./card-spacing"
import { height } from "./height"
import { isOffered } from "./offered-properties"
import { PROPERTIES } from "./property-groups"
import { statesOf } from "./states"
import { TEST_RULES } from "./test-rules"

const states = statesOf("cn-card")

describe("isOffered", () => {
  it("offers most properties for every part", () => {
    expect(isOffered(height, states, [""])).toBe(true)
  })

  it.each([
    ["[--card-spacing:--spacing(4)]", true],
    // The default size has it too, so there is something to say about it.
    ["data-[size=sm]:[--card-spacing:1rem]", true],
    ["dark:[--card-spacing:1rem]", true],
    ["p-(--card-spacing)", false],
    ["", false],
  ])("offers a rare one for %j: %j", (classes, offered) => {
    expect(isOffered(cardSpacing, states, [classes])).toBe(offered)
  })

  it("offers a removed one, or there would be no way back", () => {
    const start = "[--card-spacing:1rem]"

    expect(isOffered(cardSpacing, states, ["", start])).toBe(true)
  })

  it("offers the spacing of a card for the card alone", () => {
    const offered = TEST_RULES.filter(({ ruleId, classes }) =>
      isOffered(cardSpacing, statesOf(ruleId), [classes])
    )

    expect(new Set(offered.map(({ ruleId }) => ruleId))).toEqual(
      new Set(["cn-card"])
    )
    expect(PROPERTIES.filter(({ isRare }) => isRare)).toEqual([cardSpacing])
  })
})
