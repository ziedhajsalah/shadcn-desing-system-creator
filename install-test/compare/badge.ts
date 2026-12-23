import { FOCUS, HOVER, INVALID, combineStates } from "./component"
import type { ComparedComponent } from "./component"
import { fromCatalog } from "./from-catalog"

const { variants, states } = fromCatalog("badge")

/**
 * Badge in every variant and state that the catalog lists. The sample for "hover"
 * is a link, and only a link reacts to the mouse in most variants.
 */
export const badge: ComparedComponent = {
  id: "badge",
  samples: variants.flatMap((variant) => [
    `badge/${variant}/default`,
    `badge/${variant}/hover`,
  ]),
  elements: { badge: ":scope > *" },
  states: combineStates(states, {
    default: {},
    hover: HOVER,
    focus: FOCUS,
    invalid: INVALID,
  }),
}
