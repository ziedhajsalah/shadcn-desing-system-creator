import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { lengthNotation } from "./utility/length-notation"

export const gap = createUtilityAdapter({
  id: "gap",
  label: "Gap",
  kind: "length",
  utility: "gap",
  exampleValue: "0",
  notation: lengthNotation,
  halves: ["gap-x", "gap-y"],
})
