import { COMMON_STATES, combineStates } from "./component"
import type { ComparedComponent } from "./component"
import { findComponent, selectParts } from "./find-component"

const component = findComponent("select")

/**
 * Select's trigger in both sizes, with a placeholder and with a value, and its
 * list, held open. The parts go into the states together, those that cannot be in
 * one too: that only compares more than a person can see.
 */
export const select: ComparedComponent = {
  name: component.label,
  samples: [
    "select/default-placeholder/default",
    "select/default-value/default",
    "select/sm-placeholder/default",
    "select/sm-value/default",
    "select/list",
    "select/scroll-buttons/default",
  ],
  elements: {
    ...selectParts(component, {
      "cn-select-trigger-icon": '[data-slot="select-trigger"] > svg',
      // Two rules for one element.
      "cn-select-content-logical": '[data-slot="select-content"]',
      "cn-select-item-text": '[data-slot="select-item"] > :first-child',
      "cn-select-item-indicator": ":has(> .lucide-check)",
    }),
    "item with an icon": '[data-slot="select-item"]:has(.lucide-sun)',
    "icon in an item": ".lucide-sun",
    "selected item": '[data-slot="select-item"]:has(.lucide-check)',
    "text of the selected item":
      '[data-slot="select-item"]:has(.lucide-check) > :first-child',
    "icon of the selected item": ".lucide-check",
    "icon to scroll up": '[data-slot="select-scroll-up-button"] > svg',
    "icon to scroll down": '[data-slot="select-scroll-down-button"] > svg',
  },
  stateful: {
    selector: [
      '[data-slot="select-trigger"]',
      '[data-slot="select-trigger"] > svg',
      '[data-slot="select-item"]',
      '[data-slot^="select-scroll-"]',
    ].join(),
    ruleIds: [
      "cn-select-trigger",
      "cn-select-trigger-icon",
      "cn-select-item",
      "cn-select-scroll-up-button",
      "cn-select-scroll-down-button",
    ],
  },
  states: combineStates(component.states, {
    ...COMMON_STATES,
    open: { attributes: { "aria-expanded": "true", "data-popup-open": "" } },
    selected: { attributes: { "aria-selected": "true", "data-selected": "" } },
  }),
}
