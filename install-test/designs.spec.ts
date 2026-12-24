import { expect, test } from "@playwright/test"
import { currentCatalog } from "@/catalog"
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

const novas = resolveDesign(unedited, currentCatalog).rules
const designs = [edited, overlapping, conflicting].map(
  (design) => resolveDesign(design, currentCatalog).rules
)

// The comparison only says something about the edits that a design has.
for (const { id, parts } of listComparedComponents(currentCatalog).map((one) =>
  fromCatalog(currentCatalog, one.id)
)) {
  test(`the designs edit every rule of ${id}, in every state`, () => {
    const unchanged = parts.filter(({ ruleId }) =>
      designs.every((rules) => rules[ruleId] === novas[ruleId])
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
}

for (const { id, label, rules: start } of currentCatalog.styles) {
  test(`the controls edit every rule of ${label}, in every state`, () => {
    const { rules } = madeWithControls(id)
    const ruleIds = currentCatalog.components.flatMap(({ parts }) =>
      parts.map((part) => part.ruleId)
    )
    const changed = ruleIds.flatMap((ruleId) =>
      statesOf(ruleId)
        .filter((state) =>
          isChangedByControl(start[ruleId], rules[ruleId], state)
        )
        .map((state) => ({ ruleId, state: `${partOf(ruleId)} ${state.id}` }))
    )
    // A variant has the states of its part.
    const states = ruleIds
      .filter((ruleId) => partOf(ruleId) === ruleId)
      .flatMap((ruleId) => statesOf(ruleId).map((one) => `${ruleId} ${one.id}`))

    expect(ruleIds).toHaveLength(Object.keys(rules).length)
    expect({
      rulesWithoutEdit: ruleIds.filter(
        (ruleId) => !changed.some((one) => one.ruleId === ruleId)
      ),
      statesWithoutEdit: states.filter(
        (state) => !changed.some((one) => one.state === state)
      ),
    }).toEqual({ rulesWithoutEdit: [], statesWithoutEdit: [] })
  })
}

for (const { id, label, tokens: start } of currentCatalog.styles) {
  test(`the controls edit the theme of ${label}`, () => {
    const { tokens } = madeWithControls(id)
    for (const group of ["shared", "light", "dark"] as const) {
      const old: Readonly<Record<string, string>> = start[group]
      for (const [name, value] of Object.entries(tokens[group])) {
        expect(value, `${name} in ${group}`).not.toBe(old[name])
      }
    }
  })
}

/** Whether some control shows another value for this state than at the start. */
function isChangedByControl(
  before = "",
  after = "",
  state: StateCondition
): boolean {
  return [state, inDark(state)].some((one) =>
    PROPERTIES.some(
      ({ read }) =>
        JSON.stringify(read(before, one)) !== JSON.stringify(read(after, one))
    )
  )
}
