import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { colorNotation } from "./utility/color-notation"

export const backgroundColor = createUtilityAdapter({
  id: "background-color",
  label: "Background",
  kind: "color",
  utility: "bg",
  exampleValue: "black",
  notation: colorNotation,
})
