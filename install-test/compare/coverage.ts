import type { CatalogStyle, RuleId, StateId } from "@/domain/catalog"
import type { ComparedComponent, ComponentState } from "./component"
import { hasClassFor } from "./has-class-for"
import type { ElementStyles, PageStyles } from "./read-styles"

/**
 * Keeps track of what the preview really showed. A state that the test failed to
 * show, or an element that it did not find, is the same on both pages, so they
 * would match without having been compared.
 */
export interface Coverage {
  /** `atRest` is the same page in the first state. */
  readonly add: (
    state: ComponentState,
    styles: PageStyles,
    atRest: PageStyles
  ) => void
  /** What never showed, for a message. */
  readonly findMissing: () => ReadonlyArray<string>
}

export interface ExpectedCoverage {
  /** The class lists of the design that the preview shows. */
  readonly rules: CatalogStyle["rules"]
  /** Every rule of the component. */
  readonly ruleIds: ReadonlyArray<RuleId>
  /** Every state of the component. */
  readonly states: ReadonlyArray<StateId>
  /** The states that some samples are in without the help of the test. */
  readonly statesInSamples: ReadonlyArray<StateId>
}

export function trackCoverage(
  component: ComparedComponent,
  { rules, ruleIds, states, statesInSamples }: ExpectedCoverage
): Coverage {
  const elements = new Set(Object.keys(component.elements))
  // Without this, a selector that finds the wrong element would be right on both
  // pages, and nobody would notice a new part in the catalog.
  const uncompared = new Set(ruleIds)
  const known = new Set([
    ...statesInSamples,
    ...component.states.flatMap(({ ids }) => ids),
  ])
  // A state only changes something if the design has a class for it: the hover of
  // an input looks like the default state until someone edits it. One variant can
  // still look the same, because its class sets what it already has.
  const expected = new Set<string>()
  const changed = new Set<string>()

  return {
    add: (state, styles, atRest) => {
      styles.elements.forEach((element, index) => {
        if (element.values) elements.delete(element.element)
        for (const ruleId of element.rules) {
          uncompared.delete(ruleId)
          const what = `the state "${state.name}" of ${elementOf(ruleId)}`
          if (hasClassFor(rules, ruleId, state.ids)) expected.add(what)
          if (isChanged(element, atRest.elements[index])) changed.add(what)
        }
      })
    },
    findMissing: () => [
      ...states.filter((id) => !known.has(id)).map((id) => `the state "${id}"`),
      ...[...expected].filter((what) => !changed.has(what)),
      ...[...elements].map((name) => `the element "${name}"`),
      ...[...uncompared].map((ruleId) => `the rule ${ruleId}`),
    ],
  }
}

/** The rule of the element that a variant or a size belongs to. */
function elementOf(ruleId: RuleId): string {
  return ruleId.replace(/-(variant|size)-.+$/, "")
}

function isChanged(
  { values }: ElementStyles,
  atRest: ElementStyles | undefined
): boolean {
  return (
    values?.some((value, index) => value !== atRest?.values?.[index]) ?? false
  )
}
