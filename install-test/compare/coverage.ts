import type { CatalogStyle, RuleId } from "@/domain/catalog"
import type { ComparedComponent, ComponentState } from "./component"
import { hasClassFor } from "./has-class-for"
import { partOf } from "./part-states"
import type { PartInState } from "./part-states"
import type { ElementStyles, PageStyles } from "./read-styles"

/**
 * Keeps track of what the preview really showed. A state that nothing was in, or
 * an element that the test did not find, is the same on both pages, so they would
 * match without having been compared.
 */
export interface Coverage {
  /** Call it with each state, and with the same page without that state. */
  readonly add: (
    state: Pick<ComponentState, "name" | "ids">,
    styles: PageStyles,
    without: PageStyles
  ) => void
  /** What never showed, for a message. */
  readonly findMissing: () => ReadonlyArray<string>
}

export interface ExpectedCoverage {
  /** The class lists of the design that the preview shows. */
  readonly rules: CatalogStyle["rules"]
  /** Every rule of the component. */
  readonly ruleIds: ReadonlyArray<RuleId>
  /** Every state of its parts. The styles have to come with the same objects. */
  readonly partStates: ReadonlyArray<PartInState>
}

export function trackCoverage(
  component: Pick<ComparedComponent, "elements">,
  { rules, ruleIds, partStates }: ExpectedCoverage
): Coverage {
  const elements = new Set(Object.keys(component.elements))
  // Without this, a selector that finds the wrong element would be right on both
  // pages, and nobody would notice a new part in the catalog.
  const uncompared = new Set(ruleIds)
  // For each part, because the examples of one part can lack a state that those
  // of another part have.
  const unseen = new Set(partStates)
  // A state only changes something if the design has a class for it: the hover of
  // an input looks like the default state until someone edits it. One variant can
  // still look the same, because its class sets what it already has.
  const expected = new Set<string>()
  const changed = new Set<string>()

  return {
    add: (state, styles, without) => {
      styles.elements.forEach((element, index) => {
        if (element.values === null) return
        elements.delete(element.element)
        for (const partState of element.states) unseen.delete(partState)
        for (const ruleId of element.rules) {
          uncompared.delete(ruleId)
          const what = `what the state "${state.name}" changes in ${partOf(ruleId)}`
          if (hasClassFor(rules, ruleId, state.ids)) expected.add(what)
          if (isChanged(element, without.elements[index])) changed.add(what)
        }
      })
    },
    findMissing: () => [
      ...[...elements].map((name) => `the element "${name}"`),
      ...[...uncompared].map((ruleId) => `the rule ${ruleId}`),
      ...[...unseen].map(({ ruleId, id }) => `the state "${id}" of ${ruleId}`),
      ...[...expected].filter((what) => !changed.has(what)),
    ],
  }
}

function isChanged(
  { values }: ElementStyles,
  without: ElementStyles | undefined
): boolean {
  return (
    values?.some((value, index) => value !== without?.values?.[index]) ?? false
  )
}
