import { currentCatalog } from "@/catalog"
import type { CatalogPart } from "@/domain/catalog"
import { combineStates } from "./component"
import type { ComparedComponent } from "./component"

const { parts, states } = findButton()

/** Button in every variant and size, and every state, that the catalog lists. */
export const button: ComparedComponent = {
  samples: listNames("variant").flatMap((variant) =>
    listNames("size").map((size) => `button/${variant}/${size}`)
  ),
  elements: { button: ":scope > button", icon: ":scope svg" },
  states: combineStates(states, {
    default: {},
    hover: { pseudoClasses: ["hover"] },
    focus: { pseudoClasses: ["focus", "focus-visible"] },
    // These are the attributes that Base UI sets.
    disabled: { attributes: { disabled: "", "data-disabled": "" } },
    invalid: { attributes: { "aria-invalid": "true" } },
    open: {
      attributes: {
        "aria-haspopup": "menu",
        "aria-expanded": "true",
        "data-popup-open": "",
      },
    },
  }),
}

function findButton() {
  const found = currentCatalog.components.find(({ id }) => id === "button")
  if (!found) throw new Error("The catalog has no Button.")
  return found
}

/** `cn-button-size-lg` is the size "lg". */
function listNames(kind: CatalogPart["kind"]): Array<string> {
  return parts
    .filter((part) => part.kind === kind)
    .map(({ ruleId }) => ruleId.replace(`cn-button-${kind}-`, ""))
}
