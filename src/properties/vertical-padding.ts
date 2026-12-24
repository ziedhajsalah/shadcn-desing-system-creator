import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { lengthNotation } from "./utility/length-notation"

export const verticalPadding = createUtilityAdapter({
  id: "vertical-padding",
  label: "Vertical padding",
  kind: "length",
  utility: "py",
  exampleValue: "0",
  notation: lengthNotation,
  halves: ["pt", "pb"],
  shared: { utility: "p", rest: "px", isRestTied: false },
})
