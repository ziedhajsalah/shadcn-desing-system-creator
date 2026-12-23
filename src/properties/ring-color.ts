import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { colorNotation } from "./utility/color-notation"

export const ringColor = createUtilityAdapter({
  id: "ring-color",
  label: "Ring colour",
  kind: "color",
  utility: "ring",
  exampleValue: "black",
  notation: colorNotation,
})
