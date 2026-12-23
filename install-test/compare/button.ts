import type { CatalogPart } from "@/domain/catalog"
import { COMMON_STATES, combineStates } from "./component"
import type { ComparedComponent } from "./component"
import { findComponent } from "./find-component"

const component = findComponent("button")

/** Button in every variant and size, and every state, that the catalog lists. */
export const button: ComparedComponent = {
  name: component.label,
  samples: listNames("variant").flatMap((variant) =>
    listNames("size").map((size) => `button/${variant}/${size}`)
  ),
  elements: { button: ":scope > button", icon: ":scope svg" },
  stateful: {
    selector: ":scope > button",
    ruleIds: component.parts.map(({ ruleId }) => ruleId),
  },
  states: combineStates(component.states, {
    ...COMMON_STATES,
    open: {
      attributes: {
        "aria-haspopup": "menu",
        "aria-expanded": "true",
        "data-popup-open": "",
      },
    },
  }),
}

/** `cn-button-size-lg` is the size "lg". */
function listNames(kind: CatalogPart["kind"]): Array<string> {
  return component.parts
    .filter((part) => part.kind === kind)
    .map(({ ruleId }) => ruleId.replace(`cn-button-${kind}-`, ""))
}
