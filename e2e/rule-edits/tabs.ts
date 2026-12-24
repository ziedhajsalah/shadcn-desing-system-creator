import { HEIGHT, RED, red, type } from "./rule-edit"
import type { RuleEdit } from "./rule-edit"

export const tabs: ReadonlyArray<RuleEdit> = [
  {
    part: "Base",
    change: type("Gap in pixels", "40"),
    shownIn: ["tabs/default/horizontal"],
    css: { "row-gap": "40px" },
  },
  {
    part: "List",
    change: type(HEIGHT, "60"),
    shownIn: ["tabs/default/horizontal", "[role=tablist]"],
    css: { height: "60px" },
  },
  {
    part: "List variant default",
    change: red("Background"),
    shownIn: ["tabs/default/horizontal", "[role=tablist]"],
    notIn: ["tabs/line/horizontal", "[role=tablist]"],
    css: { "background-color": RED },
  },
  {
    part: "List variant line",
    change: type("Gap in pixels", "17"),
    shownIn: ["tabs/line/horizontal", "[role=tablist]"],
    notIn: ["tabs/default/horizontal", "[role=tablist]"],
    css: { "column-gap": "17px" },
  },
  {
    part: "Trigger",
    state: "Selected",
    change: red("Background"),
    shownIn: ["tabs/default/horizontal", "[role=tab][data-active]"],
    notIn: ["tabs/default/horizontal", "[role=tab]:not([data-active])"],
    css: { "background-color": RED },
  },
  {
    part: "Content",
    state: "Focus",
    change: type("Ring width in pixels", "4"),
    shownIn: ["tabs/content/focus", "[role=tabpanel]"],
    notIn: ["tabs/content/default", "[role=tabpanel]"],
    css: { "box-shadow": / 0px 0px 0px 4px/ },
  },
]
