import { RED, pick, red, type } from "./rule-edit"
import type { RuleEdit } from "./rule-edit"

export const badge: ReadonlyArray<RuleEdit> = [
  {
    part: "Base",
    change: pick("Corner radius", /^None/),
    shownIn: ["badge/outline/default"],
    css: { "border-radius": "0px" },
  },
  {
    part: "Variant default",
    change: red("Background"),
    shownIn: ["badge/default/default"],
    notIn: ["badge/outline/default"],
    css: { "background-color": RED },
  },
  {
    part: "Variant secondary",
    change: red("Text colour"),
    shownIn: ["badge/secondary/default"],
    css: { color: RED },
  },
  {
    part: "Variant destructive",
    change: type("Opacity in percent", "70"),
    shownIn: ["badge/destructive/default"],
    css: { opacity: "0.7" },
  },
  {
    part: "Variant outline",
    change: red("Border colour"),
    shownIn: ["badge/outline/default"],
    css: { "border-color": RED },
  },
  {
    part: "Variant ghost",
    state: "Hover",
    change: red("Background"),
    shownIn: ["badge/ghost/hover"],
    css: { "background-color": RED },
  },
  {
    part: "Variant link",
    change: type("Letter spacing in percent", "10"),
    shownIn: ["badge/link/default"],
    css: { "letter-spacing": "1.2px" },
  },
]
