import { RED, red, type } from "./rule-edit"
import type { RuleEdit } from "./rule-edit"

export const card: ReadonlyArray<RuleEdit> = [
  {
    part: "Base",
    state: "Small",
    change: type("Spacing in pixels", "9"),
    shownIn: ["card/sm"],
    notIn: ["card/default"],
    css: { "padding-top": "9px", "row-gap": "9px" },
  },
  {
    part: "Header",
    change: type("Gap in pixels", "13"),
    shownIn: ["card/default", "[data-slot=card-header]"],
    css: { "row-gap": "13px" },
  },
  {
    part: "Title",
    change: type("Font size in pixels", "22"),
    shownIn: ["card/default", "[data-slot=card-title]"],
    css: { "font-size": "22px" },
  },
  {
    part: "Description",
    change: red("Text colour"),
    shownIn: ["card/default", "[data-slot=card-description]"],
    css: { color: RED },
  },
  {
    part: "Content",
    change: type("Horizontal padding in pixels", "3"),
    shownIn: ["card/default", "[data-slot=card-content]"],
    css: { "padding-left": "3px" },
  },
  {
    part: "Footer",
    change: red("Background"),
    shownIn: ["card/default", "[data-slot=card-footer]"],
    // The colour before it was half transparent, and that stays.
    css: { "background-color": /^oklab\(0\.577 .* 0\.5\)$/ },
  },
]
