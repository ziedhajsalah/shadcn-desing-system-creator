import { RED, red } from "./rule-edit"
import type { RuleEdit } from "./rule-edit"

export const checkbox: ReadonlyArray<RuleEdit> = [
  {
    part: "Indicator",
    change: red("Text colour"),
    shownIn: ["checkbox/checked/default", "[data-slot=checkbox-indicator]"],
    css: { color: RED },
  },
  {
    part: "Base",
    state: "Selected",
    change: red("Background"),
    shownIn: ["checkbox/checked/default"],
    notIn: ["checkbox/unchecked/default"],
    css: { "background-color": RED },
  },
]
