import { expect, test } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import type { RuleId } from "@/domain/catalog"
import { resolveDesign } from "@/domain/resolve-design"
import { inDark } from "@/properties/property-adapter"
import type { StateCondition } from "@/properties/property-adapter"
import { PROPERTIES } from "@/properties/property-groups"
import { statesOf } from "@/properties/states"
import { listComparedComponents } from "./compare/compared-components"
import { fromCatalog } from "./compare/from-catalog"
import { hasClassFor } from "./compare/has-class-for"
import { partOf } from "./compare/part-states"
import { conflicting, edited, overlapping, unedited } from "./designs"
import { madeWithControls } from "./made-with-controls"

const start = resolveDesign(unedited, currentCatalog).rules
const designs = [edited, overlapping, conflicting].map(
  (design) => resolveDesign(design, currentCatalog).rules
)

const withControls = resolveDesign(madeWithControls, currentCatalog).rules

// The comparison only says something about the edits that a design has.
for (const { id, parts } of listComparedComponents(currentCatalog).map((one) =>
  fromCatalog(currentCatalog, one.id)
)) {
  test(`the designs edit every rule of ${id}, in every state`, () => {
    const unchanged = parts.filter(({ ruleId }) =>
      designs.every((rules) => rules[ruleId] === start[ruleId])
    )
    const withoutState = parts
      // Variants and sizes have the states of the element that they belong to.
      .filter(({ kind }) => kind === "base" || kind === "part")
      .flatMap(({ ruleId }) =>
        statesOf(ruleId)
          .filter(({ modifiers }) => modifiers.length > 0)
          .filter((state) =>
            designs.every((rules) => !hasClassFor(rules, ruleId, [state.id]))
          )
          .map((state) => `${ruleId} ${state.id}`)
      )

    expect(unchanged.map(({ ruleId }) => ruleId)).toEqual([])
    expect(withoutState).toEqual([])
  })

  test(`the controls edit every rule of ${id}, in every state`, () => {
    const changed = parts.flatMap(({ ruleId }) =>
      statesOf(ruleId)
        .filter((state) => isChangedByControl(ruleId, state))
        .map((state) => ({ ruleId, state: `${partOf(ruleId)} ${state.id}` }))
    )
    // A variant has the states of its part.
    const states = parts.flatMap(({ ruleId }) =>
      partOf(ruleId) === ruleId
        ? statesOf(ruleId).map((state) => `${ruleId} ${state.id}`)
        : []
    )

    expect({
      rulesWithoutEdit: parts
        .map(({ ruleId }) => ruleId)
        .filter((ruleId) => !changed.some((one) => one.ruleId === ruleId)),
      statesWithoutEdit: states.filter(
        (state) => !changed.some((one) => one.state === state)
      ),
    }).toEqual({ rulesWithoutEdit: [], statesWithoutEdit: [] })
  })
}

/** Whether some control shows another value for this state than at the start. */
function isChangedByControl(ruleId: RuleId, state: StateCondition): boolean {
  const [before = "", after = ""] = [start[ruleId], withControls[ruleId]]
  return [state, inDark(state)].some((one) =>
    PROPERTIES.some(
      ({ read }) =>
        JSON.stringify(read(before, one)) !== JSON.stringify(read(after, one))
    )
  )
}
