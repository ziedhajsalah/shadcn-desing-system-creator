import { HEIGHT, RED, pick, red, type } from "./rule-edit"
import type { RuleEdit } from "./rule-edit"

export const button: ReadonlyArray<RuleEdit> = [
  {
    part: "Base",
    state: "Disabled",
    change: type("Opacity in percent", "30"),
    shownIn: ["button/outline/default/disabled"],
    css: { opacity: "0.3" },
  },
  {
    part: "Variant default",
    change: red("Background"),
    shownIn: ["button/default/default"],
    css: { "background-color": RED },
  },
  {
    part: "Variant outline",
    change: red("Border colour"),
    shownIn: ["button/outline/default"],
    css: { "border-color": RED },
  },
  {
    part: "Variant secondary",
    change: red("Text colour"),
    shownIn: ["button/secondary/default"],
    css: { color: RED },
  },
  {
    part: "Variant ghost",
    state: "Hover",
    change: red("Background"),
    shownIn: ["button/ghost/default/hover"],
    css: { "background-color": RED },
  },
  {
    part: "Variant destructive",
    change: type("Background Opacity in percent", "60"),
    shownIn: ["button/destructive/default"],
    css: { "background-color": / 0\.6\)$/ },
  },
  {
    part: "Variant link",
    change: pick("Font weight", /^Bold/),
    shownIn: ["button/link/default"],
    css: { "font-weight": "700" },
  },
  {
    part: "Size default",
    change: type("Horizontal padding in pixels", "24"),
    shownIn: ["button/default/default"],
    css: { "padding-left": "24px", "padding-right": "24px" },
  },
  {
    part: "Size xs",
    change: pick("Corner radius", /^None/),
    shownIn: ["button/default/xs"],
    css: { "border-radius": "0px" },
  },
  {
    part: "Size sm",
    change: type("Font size in pixels", "11"),
    shownIn: ["button/default/sm"],
    css: { "font-size": "11px" },
  },
  {
    part: "Size lg",
    change: type(HEIGHT, "52"),
    shownIn: ["button/default/lg"],
    css: { height: "52px" },
  },
  {
    part: "Size icon",
    change: type(HEIGHT, "40"),
    shownIn: ["button/default/icon"],
    css: { height: "40px", width: "40px" },
  },
  {
    part: "Size icon xs",
    change: type(HEIGHT, "17"),
    shownIn: ["button/default/icon-xs"],
    css: { height: "17px", width: "17px" },
  },
  {
    part: "Size icon sm",
    change: pick("Corner radius", /^Small/),
    shownIn: ["button/default/icon-sm"],
    css: { "border-radius": "6px" },
  },
  {
    part: "Size icon lg",
    change: type(HEIGHT, "60"),
    shownIn: ["button/default/icon-lg"],
    css: { height: "60px", width: "60px" },
  },
]
