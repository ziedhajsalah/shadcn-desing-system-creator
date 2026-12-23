import { combineStates } from "./component"
import type { ComparedComponent } from "./component"

/**
 * Card in both sizes, with each of its parts. One example is really small, so the
 * test does not have to show that state.
 */
export const card: ComparedComponent = {
  id: "card",
  samples: ["default", "sm"].map((size) => `card/${size}`),
  elements: {
    card: "[data-slot=card]",
    header: "[data-slot=card-header]",
    title: "[data-slot=card-title]",
    description: "[data-slot=card-description]",
    content: "[data-slot=card-content]",
    footer: "[data-slot=card-footer]",
  },
  states: combineStates(["default"], { default: {} }),
}
