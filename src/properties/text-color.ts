import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { colorNotation } from "./utility/color-notation"

export const textColor = createUtilityAdapter({
  id: "text-color",
  label: "Text colour",
  kind: "color",
  utility: "text",
  exampleValue: "black",
  notation: colorNotation,
})
