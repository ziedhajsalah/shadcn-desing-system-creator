import { combineStates } from "./component"
import type { ComparedComponent } from "./component"

/**
 * Card in both sizes, with each of its parts, an action and an image. One example
 * is really small, so the test does not have to show that state.
 */
export const card: ComparedComponent = {
  id: "card",
  samples: ["default", "sm", "action", "image-first", "image-last"].map(
    (example) => `card/${example}`
  ),
  elements: {
    card: "[data-slot=card]",
    header: "[data-slot=card-header]",
    title: "[data-slot=card-title]",
    description: "[data-slot=card-description]",
    action: "[data-slot=card-action]",
    // A Button too, so it also has the rules of that.
    "button in the action": "[data-slot=card-action] > button",
    image: "[data-slot=card] > img",
    content: "[data-slot=card-content]",
    footer: "[data-slot=card-footer]",
  },
  states: combineStates(["default"], { default: {} }),
}
