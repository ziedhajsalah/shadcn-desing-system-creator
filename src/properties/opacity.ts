import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { readOpacity, writeOpacity } from "./utility/opacity-notation"

/** Of the whole part, in percent. A colour has an opacity of its own. */
export const opacity = createUtilityAdapter({
  id: "opacity",
  label: "Opacity",
  kind: "opacity",
  utility: "opacity",
  exampleValue: "0",
  notation: { read: readOpacity, write: writeOpacity },
})
