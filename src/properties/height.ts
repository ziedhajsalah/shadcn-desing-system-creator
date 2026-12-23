import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { lengthNotation } from "./utility/length-notation"

export const height = createUtilityAdapter({
  id: "height",
  label: "Height",
  kind: "length",
  utility: "h",
  exampleValue: "0",
  notation: lengthNotation,
  shared: { utility: "size", rest: "w", isRestRead: false },
})
