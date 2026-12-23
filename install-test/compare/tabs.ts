import { FOCUS, HOVER, combineStates, otherState } from "./component"
import type { ComparedComponent } from "./component"
import { fromCatalog } from "./from-catalog"

const { variants } = fromCatalog("tabs")

/**
 * Tabs in every variant and direction. Each bar has a tab that is really disabled
 * and one that is really selected, so the test only has to show both together.
 */
export const tabs: ComparedComponent = {
  id: "tabs",
  samples: [
    ...variants.flatMap((variant) =>
      ["horizontal", "vertical"].map(
        (direction) => `tabs/${variant}/${direction}`
      )
    ),
    "tabs/content/default",
  ],
  elements: {
    tabs: "[data-slot=tabs]",
    list: "[data-slot=tabs-list]",
    tab: "[role=tab]",
    "tab's line": "[role=tab]::after",
    "selected tab": "[role=tab][data-active]",
    "selected tab's line": "[role=tab][data-active]::after",
    "disabled tab": "[role=tab][data-disabled]",
    "disabled tab's line": "[role=tab][data-disabled]::after",
    "tab with an icon first": "[role=tab]:has([data-icon=inline-start])",
    "tab with an icon last": "[role=tab]:has([data-icon=inline-end])",
    icon: "[role=tab] svg",
    content: "[role=tabpanel]",
  },
  statesOn: ["tab", "selected tab", "disabled tab", "content"],
  states: [
    ...combineStates(["default", "hover", "focus"], {
      default: {},
      hover: HOVER,
      focus: FOCUS,
    }),
    otherState("selected and disabled", {
      on: ["disabled tab"],
      attributes: { "aria-selected": "true", "data-active": "" },
    }),
  ],
}
