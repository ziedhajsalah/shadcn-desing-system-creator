import { FOCUS, HOVER, combineStates } from "./component"
import type { ComparedComponent } from "./component"

const TRIGGERS = [
  "default-placeholder",
  "default-value",
  "sm-placeholder",
  "sm-value",
]

/**
 * Select's trigger in both sizes, with a placeholder and with a value, and its
 * list, held open. Some samples are really disabled, invalid or open, and the list
 * has an item that is really selected, so the test does not have to show those
 * states.
 */
export const select: ComparedComponent = {
  id: "select",
  samples: [
    ...TRIGGERS.flatMap((trigger) =>
      ["default", "disabled", "invalid", "open"].map(
        (state) => `select/${trigger}/${state}`
      )
    ),
    "select/list",
    "select/scroll-buttons/default",
  ],
  elements: {
    trigger: "[data-slot=select-trigger]",
    "trigger's icon": "[data-slot=select-trigger] > svg",
    value: "[data-slot=select-value]",
    list: "[data-slot=select-content]",
    group: "[data-slot=select-group]",
    label: "[data-slot=select-label]",
    item: "[data-slot=select-item]",
    "item's text": "[data-slot=select-item] > :first-child",
    "item with an icon": "[data-slot=select-item]:has(.lucide-sun)",
    "item's icon": ".lucide-sun",
    "selected item": "[data-slot=select-item][data-selected]",
    "selected item's text":
      "[data-slot=select-item][data-selected] > :first-child",
    "place of the tick": ":has(> .lucide-check)",
    tick: ".lucide-check",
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
  states: combineStates(["default", "hover", "focus"], {
    default: {},
    hover: HOVER,
    focus: FOCUS,
  }),
}
