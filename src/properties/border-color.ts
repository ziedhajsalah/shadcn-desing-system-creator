import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { colorNotation } from "./utility/color-notation"

export const borderColor = createUtilityAdapter({
  id: "border-color",
  label: "Border colour",
  kind: "color",
  utility: "border",
  exampleValue: "black",
  notation: colorNotation,
  halves: ["border-x", "border-y"],
})
