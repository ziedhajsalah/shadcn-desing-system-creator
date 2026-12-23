import { expect, test } from "@playwright/test"
import type { Difference } from "./compare-component"
import { combineStates } from "./component"
import type { ComparedComponent } from "./component"
import { describeDifferences } from "./describe-differences"

const component: ComparedComponent = {
  name: "Button",
  samples: ["a/sm", "a/lg", "b/sm", "b/lg"],
  elements: { button: "button" },
  stateful: { selector: "button", ruleIds: [] },
  states: combineStates(["default", "hover"], { default: {}, hover: {} }),
}

test("says what differs, and where", () => {
  const differences = [
    difference({ sample: "a/lg", state: "default" }),
    difference({ sample: "a/lg", state: "hover" }),
    difference({ sample: "b/lg", state: "default" }),
    difference({ sample: "b/lg", state: "hover" }),
    difference({ sample: "a/sm", state: "hover", scheme: "dark" }),
  ]

  expect(describeDifferences({ differences, compared: 4000 }, component)).toBe(
    `
5 of 4,000 values differ, in 3 of 4 samples.

button: height
  preview:   1px
  installed: 2px
    a/lg, b/lg: every state (light)
    a/sm: hover (dark)`.trim()
  )
})

test("lists properties that differ in the same way once", () => {
  const differences = ["width", "inline-size"].flatMap((property) =>
    (["light", "dark"] as const).map((scheme) =>
      difference({ property, scheme })
    )
  )

  expect(
    describeDifferences({ differences, compared: 4000 }, component)
  ).toContain(
    `
button: width, inline-size
  preview:   1px
  installed: 2px
    a/sm: hover (light and dark)`.trim()
  )
})

test("counts what it leaves out", () => {
  const differences = Array.from({ length: 100 }, (_, index) =>
    difference({ preview: `${index}px` })
  )

  expect(
    describeDifferences({ differences, compared: 4000 }, component)
  ).toContain("… and 96 more pairs of values")
})

function difference(change: Partial<Difference>): Difference {
  return {
    sample: "a/sm",
    element: "button",
    property: "height",
    preview: "1px",
    installed: "2px",
    state: "hover",
    scheme: "light",
    ...change,
  }
}
