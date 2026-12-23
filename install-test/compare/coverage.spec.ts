import { expect, test } from "@playwright/test"
import type { RuleId } from "@/domain/catalog"
import { combineStates } from "./component"
import type { ComparedComponent, ComponentState } from "./component"
import { trackCoverage } from "./coverage"
import type { ExpectedCoverage } from "./coverage"
import type { PageStyles } from "./read-styles"

const states = combineStates(["default", "hover", "focus"], {
  default: {},
  hover: {},
  focus: {},
}).filter(({ ids }) => ids.length === 1)

const component: ComparedComponent = {
  id: "button",
  samples: ["a"],
  elements: { button: "button", icon: "svg" },
  states,
}

const expected: ExpectedCoverage = {
  rules: { "cn-button": "h-8 dark:hover:h-9 focus-visible:h-10" },
  ruleIds: ["cn-button"],
  states: ["default", "hover", "focus"],
  statesInSamples: [],
}

test("notices a state that changed nothing, and a missing element", () => {
  expect(
    findMissing(expected, ({ name }) => (name === "hover" ? "20px" : "10px"))
  ).toEqual([`the state "focus" of cn-button`, `the element "icon"`])
})

test("expects no change from a state that the design has no class for", () => {
  const rules = { "cn-button": "h-8 focus-visible:h-10" }

  expect(
    findMissing({ ...expected, rules }, ({ name }) =>
      name === "focus" ? "20px" : "10px"
    )
  ).toEqual([`the element "icon"`])
})

test("notices a state of the catalog that nothing shows", () => {
  expect(
    findMissing(
      {
        ...expected,
        rules: {},
        states: [...expected.states, "disabled", "invalid"],
        statesInSamples: ["disabled"],
      },
      () => "10px"
    )
  ).toEqual([`the state "invalid"`, `the element "icon"`])
})

test("notices a rule of the catalog that no compared element has", () => {
  const ruleIds: Array<RuleId> = ["cn-button", "cn-button-size-lg"]

  expect(
    findMissing({ ...expected, rules: {}, ruleIds }, () => "10px")
  ).toEqual([`the element "icon"`, "the rule cn-button-size-lg"])
})

/** What is missing when a button has these heights and no icon. */
function findMissing(
  coverage: ExpectedCoverage,
  heightIn: (state: ComponentState) => string
): ReadonlyArray<string> {
  const { add, findMissing: find } = trackCoverage(component, coverage)
  const atRest = stylesWith("10px")
  for (const state of states) add(state, stylesWith(heightIn(state)), atRest)
  return find()
}

function stylesWith(height: string): PageStyles {
  const rules: Array<RuleId> = ["cn-button"]
  return {
    properties: ["height"],
    elements: [
      { sample: "a", element: "button", rules, values: [height] },
      { sample: "a", element: "icon", rules: [], values: null },
    ],
  }
}
