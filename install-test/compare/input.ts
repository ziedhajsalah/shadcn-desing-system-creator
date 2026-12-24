import type { Catalog } from "@/domain/catalog"
import { DISABLED, FOCUS, HOVER, INVALID, combineStates } from "./component"
import type { ComparedComponent } from "./component"
import { fromCatalog } from "./from-catalog"

/** Input with each kind of content, in every state that the catalog lists. */
export function input(catalog: Catalog): ComparedComponent {
  const { states } = fromCatalog(catalog, "input")
  return {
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
      disabled: DISABLED,
      invalid: INVALID,
    }),
  }
}
