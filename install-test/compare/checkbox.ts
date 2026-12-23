import { FOCUS, HOVER, INVALID, combineStates } from "./component"
import type { ComparedComponent } from "./component"

const EXAMPLES = [
  "unchecked",
  "checked",
  "with-label",
  "in-box",
  "in-box-checked",
]

/**
 * Checkbox, checked and not, with a label, and in a label with a border. Some
 * samples are really disabled or checked, so the test does not have to show those
 * states.
 */
export const checkbox: ComparedComponent = {
  id: "checkbox",
  samples: EXAMPLES.flatMap((example) =>
    ["default", "disabled"].map((state) => `checkbox/${example}/${state}`)
  ),
  elements: {
    checkbox: "[data-slot=checkbox]",
    "space to click": "[data-slot=checkbox]::after",
    indicator: "[data-slot=checkbox-indicator]",
    icon: "[data-slot=checkbox-indicator] svg",
  },
  states: combineStates(["default", "hover", "focus", "invalid"], {
    default: {},
    hover: HOVER,
    focus: FOCUS,
    invalid: INVALID,
  }),
}
