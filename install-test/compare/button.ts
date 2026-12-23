import { FOCUS, HOVER, INVALID, combineStates } from "./component"
import type { ComparedComponent } from "./component"
import { fromCatalog } from "./from-catalog"

const { variants, sizes, states } = fromCatalog("button")

/** Button in every variant and size, and every state, that the catalog lists. */
export const button: ComparedComponent = {
  id: "button",
  samples: variants.flatMap((variant) =>
    sizes.map((size) => `button/${variant}/${size}`)
  ),
  elements: { button: ":scope > button", icon: ":scope svg" },
  states: combineStates(states, {
    default: {},
    hover: HOVER,
    focus: FOCUS,
    // These are the attributes that Base UI sets.
    disabled: { attributes: { disabled: "", "data-disabled": "" } },
    invalid: INVALID,
    open: {
      attributes: {
        "aria-haspopup": "menu",
        "aria-expanded": "true",
        "data-popup-open": "",
      },
    },
  }),
}
