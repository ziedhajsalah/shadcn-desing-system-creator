import { FOCUS, HOVER, combineStates } from "./component"
import type { ComparedComponent } from "./component"
import { popupStates } from "./popup-states"

/** Dialog, held open, with its overlay. Only its close button has more states. */
export const dialog: ComparedComponent = {
  id: "dialog",
  samples: ["dialog/open"],
  elements: {
    overlay: "[data-slot=dialog-overlay]",
    dialog: "[data-slot=dialog-content]",
    header: "[data-slot=dialog-header]",
    title: "[data-slot=dialog-title]",
    description: "[data-slot=dialog-description]",
    "link in the description": "[data-slot=dialog-description] > a",
    footer: "[data-slot=dialog-footer]",
    // A Button too, so it also has the rules of that.
    "button to close": "[data-slot=dialog-close]",
    "icon to close": "[data-slot=dialog-close] > svg",
  },
  statesOn: ["button to close", "link in the description"],
  states: [
    ...combineStates(["default", "hover", "focus"], {
      default: {},
      hover: HOVER,
      focus: FOCUS,
    }),
    ...popupStates({ on: ["overlay", "dialog"] }),
  ],
}
