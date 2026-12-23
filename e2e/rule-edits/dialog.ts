import { RED, pick, red, type } from "./rule-edit"
import type { RuleEdit } from "./rule-edit"

export const dialog: ReadonlyArray<RuleEdit> = [
  {
    part: "Overlay",
    change: type("Background Opacity in percent", "60"),
    shownIn: ["dialog/open", "[data-slot=dialog-overlay]"],
    css: { "background-color": / 0\.6\)$/ },
  },
  {
    part: "Content",
    change: pick("Corner radius", /^None/),
    shownIn: ["dialog/open", "[data-slot=dialog-content]"],
    css: { "border-radius": "0px" },
  },
  {
    part: "Header",
    change: type("Gap in pixels", "25"),
    shownIn: ["dialog/open", "[data-slot=dialog-header]"],
    css: { "row-gap": "25px" },
  },
  {
    part: "Footer",
    change: red("Border colour"),
    shownIn: ["dialog/open", "[data-slot=dialog-footer]"],
    css: { "border-top-color": RED },
  },
  {
    part: "Title",
    change: type("Font size in pixels", "30"),
    shownIn: ["dialog/open", "[data-slot=dialog-title]"],
    css: { "font-size": "30px" },
  },
  {
    part: "Description",
    change: red("Text colour"),
    shownIn: ["dialog/open", "[data-slot=dialog-description]"],
    css: { color: RED },
  },
  // Its element is also a Button. What this rule sets wins.
  {
    part: "Close",
    state: "Hover",
    change: red("Background"),
    shownIn: ["dialog/close/hover", "[data-slot=dialog-close]"],
    notIn: ["dialog/open", "[data-slot=dialog-close]"],
    css: { "background-color": RED },
  },
]
