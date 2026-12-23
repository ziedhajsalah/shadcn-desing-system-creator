import { expect, test } from "@playwright/test"
import type { RuleId } from "@/domain/catalog"
import type { ComparedComponent } from "./component"
import { trackCoverage } from "./coverage"
import type { ExpectedCoverage } from "./coverage"
import { listPartStates } from "./part-states"
import type { PartInState } from "./part-states"
import type { PageStyles } from "./read-styles"

const component: Pick<ComparedComponent, "elements"> = {
  elements: { button: "button", icon: "svg" },
}

const ruleIds: Array<RuleId> = ["cn-input"]
const partStates = listPartStates(ruleIds).filter(({ id }) =>
  ["hover", "focus"].includes(id)
)
const expected: ExpectedCoverage = {
  rules: { "cn-input": "h-8 dark:hover:h-9 focus-visible:h-10" },
  ruleIds,
  partStates,
}

/** How high a button is in each state. */
type Heights = Readonly<Record<string, string>>

const ALL_DIFFERENT: Heights = { hover: "20px", focus: "30px" }

test("notices a class for a state that changes nothing", () => {
  expect(findMissing(expected, { ...ALL_DIFFERENT, focus: "10px" })).toEqual([
    `what the state "focus" changes in cn-input`,
  ])
})

test("expects no change from a state that the design has no class for", () => {
  const rules = { "cn-input": "h-8 focus-visible:h-10" }

  expect(
    findMissing({ ...expected, rules }, { ...ALL_DIFFERENT, hover: "10px" })
  ).toEqual([])
})

test("notices an element that is nowhere", () => {
  expect(findMissing(expected, ALL_DIFFERENT, { hasIcon: false })).toEqual([
    `the element "icon"`,
  ])
})

test("notices a state that one part is never in, though another part is", () => {
  const ofIcon: PartInState = {
    ruleId: "cn-select-trigger",
    id: "hover",
    selector: "",
  }

  expect(
    findMissing(
      { ...expected, partStates: [...partStates, ofIcon] },
      ALL_DIFFERENT
    )
  ).toEqual([`the state "hover" of cn-select-trigger`])
})

test("notices a rule of the catalog that no compared element has", () => {
  expect(
    findMissing(
      { ...expected, ruleIds: [...ruleIds, "cn-button-size-lg"] },
      ALL_DIFFERENT
    )
  ).toEqual(["the rule cn-button-size-lg"])
})

/** What is missing when a button with these heights was in each of the states. */
function findMissing(
  coverage: ExpectedCoverage,
  heights: Heights,
  { hasIcon = true } = {}
): ReadonlyArray<string> {
  const { add, findMissing: find } = trackCoverage(component, coverage)
  const atRest = stylesOf("10px", [])
  for (const partState of partStates) {
    const { id } = partState
    const styles = stylesOf(heights[id] ?? "", [partState])
    add({ name: id, ids: [id] }, styles, atRest)
  }
  return find()

  function stylesOf(
    height: string,
    states: ReadonlyArray<PartInState>
  ): PageStyles {
    const icon = hasIcon ? ["16px"] : null
    return {
      properties: ["height"],
      elements: [
        {
          sample: "a",
          element: "button",
          rules: ruleIds,
          states,
          values: [height],
        },
        { sample: "a", element: "icon", rules: [], states: [], values: icon },
      ],
    }
  }
}
