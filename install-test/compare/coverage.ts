import type { ComparedComponent } from "./component"
import { findDifferences } from "./find-differences"
import type { PageStyles } from "./read-styles"

/**
 * Keeps track of what the preview really showed. A state that the test failed to
 * show, or an element that it did not find, is the same on both pages, so they
 * would match without having been compared.
 */
export interface Coverage {
  /** `atRest` is the same page in the first state. */
  readonly add: (state: string, styles: PageStyles, atRest: PageStyles) => void
  /** Throws if a state never changed anything, or an element was never there. */
  readonly check: () => void
}

export function trackCoverage({
  states,
  elements,
}: ComparedComponent): Coverage {
  const missing = new Set([
    ...states.slice(1).map(({ name }) => `the state "${name}"`),
    ...Object.keys(elements).map((name) => `the element "${name}"`),
  ])
  return {
    add: (state, styles, atRest) => {
      if (findDifferences(styles, atRest).differences.length > 0) {
        missing.delete(`the state "${state}"`)
      }
      for (const { element, values } of styles.elements) {
        if (values) missing.delete(`the element "${element}"`)
      }
    },
    check: () => {
      if (missing.size === 0) return
      throw new Error(`The preview never showed ${[...missing].join(", ")}.`)
    },
  }
}
