import { FOCUS, HOVER, INVALID, combineStates } from "./component"
import type { ComparedComponent } from "./component"
import { fromCatalog } from "./from-catalog"

const { states } = fromCatalog("input")

/** Input with each kind of content, in every state that the catalog lists. */
export const input: ComparedComponent = {
  id: "input",
  samples: ["placeholder", "text", "file"].map(
    (content) => `input/${content}/default`
  ),
  elements: {
    input: ":scope > input",
    placeholder: ":scope > [placeholder]::placeholder",
    "file button": ":scope > [type=file]::file-selector-button",
  },
  states: combineStates(states, {
    default: {},
    hover: HOVER,
    focus: FOCUS,
    // These are the attributes that Base UI sets.
    disabled: { attributes: { disabled: "", "data-disabled": "" } },
    invalid: INVALID,
  }),
}
