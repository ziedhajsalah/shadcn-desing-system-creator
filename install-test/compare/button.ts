import type { Catalog } from "@/domain/catalog"
import {
  DISABLED,
  FOCUS,
  HOVER,
  INVALID,
  combineStates,
  otherState,
} from "./component"
import type { ComparedComponent } from "./component"
import { fromCatalog } from "./from-catalog"

/**
 * Button in every variant and size, and every state, that the catalog lists. Also
 * pressed and in a ButtonGroup: its rules have classes for those, but no control
 * edits them.
 */
export function button(catalog: Catalog): ComparedComponent {
  const { variants, sizes, states } = fromCatalog(catalog, "button")
  // Those with a class for an icon beside the text.
  const textSizes = sizes.filter((size) => !size.startsWith("icon"))
  return {
    id: "button",
    samples: [
      ...variants.flatMap((variant) =>
        sizes.map((size) => `button/${variant}/${size}`)
      ),
      ...["inline-start", "inline-end"].flatMap((place) =>
        textSizes.map((size) => `button/${place}/${size}`)
      ),
    ],
    elements: { button: ":scope > button", icon: ":scope svg" },
    states: [
      ...combineStates(states, {
        default: {},
        hover: HOVER,
        focus: FOCUS,
        disabled: DISABLED,
        invalid: INVALID,
        open: {
          attributes: {
            "aria-haspopup": "menu",
            "aria-expanded": "true",
            "data-popup-open": "",
          },
        },
      }),
      otherState("pressed", { pseudoClasses: ["hover", "active"] }),
      otherState("in a group", {
        attributesAround: { "data-slot": "button-group" },
      }),
    ],
  }
}
