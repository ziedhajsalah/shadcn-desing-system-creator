import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { lineWidthNotation } from "./utility/line-width-notation"

/** In pixels. */
export const borderWidth = createUtilityAdapter({
  id: "border-width",
  label: "Border width",
  kind: "pixels",
  utility: "border",
  exampleValue: "0",
  notation: lineWidthNotation,
  halves: ["border-x", "border-y"],
})
