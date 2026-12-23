import { COMMON_STATES, combineStates } from "./component"
import type { ComparedComponent } from "./component"
import { findComponent, selectParts } from "./find-component"

const component = findComponent("dialog")

/** Dialog, held open, with its overlay. Only the close button has more states. */
export const dialog: ComparedComponent = {
  name: component.label,
  samples: ["dialog/open"],
  elements: {
    ...selectParts(component),
    "link in the description": '[data-slot="dialog-description"] > a',
    "icon to close": '[data-slot="dialog-close"] > svg',
  },
  stateful: {
    selector: '[data-slot="dialog-close"]',
    // It is a Button too.
    ruleIds: [
      "cn-dialog-close",
      "cn-button",
      "cn-button-variant-ghost",
      "cn-button-size-icon-sm",
    ],
  },
  states: combineStates(
    // The sample is always open.
    component.states.filter((state) => state !== "open"),
    COMMON_STATES
  ),
}
