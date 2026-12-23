import { expect, test } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { resolveDesign } from "@/domain/resolve-design"
import { statesOf } from "@/properties/states"
import { comparedComponents } from "./compare/compared-components"
import { fromCatalog } from "./compare/from-catalog"
import { hasClassFor } from "./compare/has-class-for"
import { conflicting, edited, overlapping, unedited } from "./designs"

const start = resolveDesign(unedited, currentCatalog).rules
const designs = [edited, overlapping, conflicting].map(
  (design) => resolveDesign(design, currentCatalog).rules
)

// The comparison only says something about the edits that a design has.
for (const { id, parts } of comparedComponents.map((one) =>
  fromCatalog(one.id)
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
}
