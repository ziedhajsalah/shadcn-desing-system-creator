import { FOCUS, HOVER, INVALID, combineStates, otherState } from "./component"
import type { ComparedComponent } from "./component"
import { popupStates } from "./popup-states"

const TRIGGERS = [
  "default-placeholder",
  "default-value",
  "sm-placeholder",
  "sm-value",
]

/** Where Base UI can put a list beside its trigger. */
const SIDES = ["top", "right", "bottom", "left", "inline-start", "inline-end"]

/**
 * Select's trigger in both sizes, with a placeholder and with a value, and its
 * list, held open. Some samples are really disabled or open, and the list has an
 * item that is really selected, so the test does not have to show those states.
 */
export const select: ComparedComponent = {
  id: "select",
  samples: [
    ...TRIGGERS.flatMap((trigger) =>
      ["default", "disabled", "open"].map(
        (state) => `select/${trigger}/${state}`
      )
    ),
    "select/with-icon",
    "select/list",
    "select/scroll-buttons/default",
  ],
  elements: {
    trigger: "[data-slot=select-trigger]",
    "trigger's icon": "[data-slot=select-trigger] > svg",
    value: "[data-slot=select-value]",
    "value's icon": "[data-slot=select-value] > svg",
    list: "[data-slot=select-content]",
    group: "[data-slot=select-group]",
    label: "[data-slot=select-label]",
    item: "[data-slot=select-item]",
    "item's text": "[data-slot=select-item] > :first-child",
    "item with an icon": "[data-slot=select-item]:has(> :first-child > svg)",
    "item's icon": "[data-slot=select-item] > :first-child > svg",
    "selected item": "[data-slot=select-item][data-selected]",
    "selected item's text":
      "[data-slot=select-item][data-selected] > :first-child",
    "place of the tick": "[data-slot=select-item] > :nth-child(2)",
    tick: "[data-slot=select-item] > :nth-child(2) > svg",
    "disabled item": "[data-slot=select-item][data-disabled]",
    separator: "[data-slot=select-separator]",
    "button to scroll up": "[data-slot=select-scroll-up-button]",
    "icon to scroll up": "[data-slot=select-scroll-up-button] > svg",
    "button to scroll down": "[data-slot=select-scroll-down-button]",
    "icon to scroll down": "[data-slot=select-scroll-down-button] > svg",
  },
  statesOn: [
    "trigger",
    "item",
    "selected item",
    "disabled item",
    "button to scroll up",
    "button to scroll down",
  ],
  states: [
    ...combineStates(["default", "hover", "focus", "invalid"], {
      default: {},
      hover: HOVER,
      focus: FOCUS,
      invalid: INVALID,
    }),
    otherState("selected and disabled", {
      on: ["disabled item"],
      attributes: { "aria-selected": "true", "data-selected": "" },
    }),
    ...popupStates({ on: ["list"], sides: SIDES }),
    // The other way to put the list: over its trigger.
    otherState("over the trigger", {
      on: ["list"],
      attributes: { "data-align-trigger": "true" },
    }),
  ],
}
