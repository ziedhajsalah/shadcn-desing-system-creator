import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { lengthNotation } from "./utility/length-notation"

export const horizontalPadding = createUtilityAdapter({
  id: "horizontal-padding",
  label: "Horizontal padding",
  kind: "length",
  utility: "px",
  exampleValue: "0",
  notation: lengthNotation,
  halves: ["pl", "pr"],
  shared: { utility: "p", rest: "py", isRestTied: false },
})
