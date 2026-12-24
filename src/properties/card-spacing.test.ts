import { expect, it } from "vitest"
import { cardSpacing, isCardSpacing } from "./card-spacing"
import { gap } from "./gap"
import { horizontalPadding } from "./horizontal-padding"
import { statesOf } from "./states"
import { TEST_RULES } from "./test-rules"

const [DEFAULT, SMALL] = statesOf("cn-card")

it("reads the spacing of a card in both sizes", () => {
  const { classes = "" } =
    TEST_RULES.find(({ ruleId }) => ruleId === "cn-card") ?? {}

  expect(cardSpacing.read(classes, DEFAULT)).toEqual({
    amount: 4,
    unit: "spacing",
  })
  expect(SMALL && cardSpacing.read(classes, SMALL)).toEqual({
    amount: 3,
    unit: "spacing",
  })
})

it.each([
  ["px-(--card-spacing)", true],
  ["p-(--card-spacing)", true],
  ["pl-(--card-spacing)", true],
  // One side is something else, so it does not just follow.
  ["pl-(--card-spacing) pr-2", false],
  ["px-(--other)", false],
  ["px-[calc(var(--card-spacing)*2)]", false],
  ["px-4", false],
  ["", false],
])("knows whether %j follows the spacing: %j", (classes, follows) => {
  expect(isCardSpacing(horizontalPadding.read(classes, DEFAULT))).toBe(follows)
})

it("knows it for a gap too", () => {
  expect(isCardSpacing(gap.read("gap-(--card-spacing)", DEFAULT))).toBe(true)
})
