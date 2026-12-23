import { FOCUS, HOVER, combineStates } from "./component"
import type { ComparedComponent } from "./component"

/**
 * Checkbox, checked and not, and with a label. Some samples are really disabled,
 * invalid or checked, so the test does not have to show those states.
 */
export const checkbox: ComparedComponent = {
  id: "checkbox",
  samples: ["unchecked", "checked", "with-label"].flatMap((example) =>
    ["default", "disabled", "invalid"].map(
      (state) => `checkbox/${example}/${state}`
    )
  ),
  elements: {
    checkbox: "[data-slot=checkbox]",
    "space to click": "[data-slot=checkbox]::after",
    indicator: "[data-slot=checkbox-indicator]",
    icon: "[data-slot=checkbox-indicator] svg",
  },
  states: combineStates(["default", "hover", "focus"], {
    default: {},
    hover: HOVER,
    focus: FOCUS,
  }),
}
