import type { CatalogStyle } from "@/domain/catalog"
import { HEIGHT, NO_RADIUS, RED, pick, red, type } from "./rule-edit"
import type { RuleEdit } from "./rule-edit"

export const select = ({ rules }: CatalogStyle): ReadonlyArray<RuleEdit> => [
  {
    part: "Group",
    change: type("Vertical padding in pixels", "18"),
    shownIn: ["select/list", "[data-slot=select-group]"],
    css: { "padding-top": "18px", "padding-bottom": "18px" },
  },
  {
    part: "Value",
    change: type("Letter spacing in percent", "15"),
    shownIn: ["select/default-value/default", "[data-slot=select-value]"],
    css: { "letter-spacing": "0.15em" },
  },
  {
    part: "Content",
    ...NO_RADIUS,
    shownIn: ["select/list", "[data-slot=select-content]"],
  },
  // Its element also has the rule above. What this one sets wins.
  {
    part: "Content on inline sides",
    change: type("Ring width in pixels", "5"),
    shownIn: ["select/list", "[data-slot=select-content]"],
    css: { "box-shadow": / 0px 0px 0px 5px/ },
  },
  {
    part: "Label",
    change: red("Text colour"),
    shownIn: ["select/list", "[data-slot=select-label]"],
    css: { color: RED },
  },
  {
    part: "Item text",
    change: type("Gap in pixels", "21"),
    shownIn: ["select/list", "[data-slot=select-item]:has(svg) > :first-child"],
    css: { "column-gap": "21px" },
  },
  {
    part: "Item indicator",
    change: type(HEIGHT, "24"),
    shownIn: ["select/list", ".cn-select-item-indicator"],
    css: {
      height: "24px",
      // Square in most styles, and then it stays square. In the others, it is as
      // wide as its icon.
      ...(/\bsize-/.test(rules["cn-select-item-indicator"] ?? "") && {
        width: "24px",
      }),
    },
  },
  {
    part: "Separator",
    change: type(HEIGHT, "7"),
    shownIn: ["select/list", "[data-slot=select-separator]"],
    css: { height: "7px" },
  },
  {
    part: "Trigger",
    change: type(HEIGHT, "46"),
    shownIn: ["select/default-value/default"],
    css: { height: "46px" },
  },
  {
    part: "Trigger icon",
    change: red("Text colour"),
    shownIn: ["select/default-value/default", "svg"],
    css: { color: RED },
  },
  {
    part: "Scroll up button",
    change: type("Vertical padding in pixels", "11"),
    shownIn: [
      "select/scroll-buttons/default",
      "[data-slot=select-scroll-up-button]",
    ],
    css: { "padding-top": "11px" },
  },
  {
    part: "Scroll down button",
    state: "Hover",
    change: red("Background"),
    shownIn: [
      "select/scroll-buttons/hover",
      "[data-slot=select-scroll-down-button]",
    ],
    notIn: [
      "select/scroll-buttons/default",
      "[data-slot=select-scroll-down-button]",
    ],
    css: { "background-color": RED },
  },
  {
    part: "Item",
    state: "Selected",
    change: pick("Font weight", /^Bold/),
    shownIn: ["select/list", "[data-slot=select-item][data-selected]"],
    notIn: ["select/list", "[data-slot=select-item]"],
    css: { "font-weight": "700" },
  },
]
