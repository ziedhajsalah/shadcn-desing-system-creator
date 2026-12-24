import { type } from "./rule-edit"
import type { RuleEdit } from "./rule-edit"

export const input: ReadonlyArray<RuleEdit> = [
  {
    part: "Base",
    state: "Focus",
    change: type("Ring width in pixels", "6"),
    shownIn: ["input/text/focus"],
    notIn: ["input/text/default"],
    css: { "box-shadow": / 0px 0px 0px 6px/ },
  },
]
