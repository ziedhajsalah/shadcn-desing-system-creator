import { addTo } from "../starting-design"
import type { ComponentEdits } from "./component-edits"

export const select: ComponentEdits = {
  edited: {
    "cn-select-trigger": addTo(
      "cn-select-trigger",
      "border-2 shadow-sm data-[size=default]:h-11 data-[size=sm]:px-4",
      "hover:border-primary aria-expanded:border-ring data-placeholder:italic"
    ),
    "cn-select-trigger-icon": "size-5 data-popup-open:rotate-180",
    "cn-select-value": "flex flex-1 text-right tracking-wide",
    "cn-select-content": addTo(
      "cn-select-content",
      "rounded-2xl border-2 border-primary bg-muted shadow-lg"
    ),
    // On the same element as the rule above, and it wins.
    "cn-select-content-logical": addTo("cn-select-content-logical", "ring-4"),
    "cn-select-group": "scroll-my-2 p-3",
    "cn-select-label": "px-3 py-2 text-sm font-semibold uppercase",
    "cn-select-item": addTo(
      "cn-select-item",
      "rounded-none py-2.5 focus:bg-primary focus:text-background",
      "aria-selected:font-semibold data-disabled:line-through",
      "[&_svg:not([class*='size-'])]:size-5"
    ),
    "cn-select-item-text": "flex flex-1 gap-4 tracking-wide",
    "cn-select-item-indicator":
      "pointer-events-none absolute left-1 flex size-6 text-primary",
    "cn-select-separator": "mx-2 my-3 h-0.5 bg-ring",
    "cn-select-scroll-up-button": addTo(
      "cn-select-scroll-up-button",
      "py-2 text-primary hover:bg-accent"
    ),
    "cn-select-scroll-down-button": addTo(
      "cn-select-scroll-down-button",
      "justify-end hover:text-primary"
    ),
  },
  overlapping: {
    "cn-select-trigger": addTo(
      "cn-select-trigger",
      "px-1 pl-6 text-lg md:text-xs dark:bg-muted data-[size=sm]:h-10",
      // The last of these in Tailwind's order wins when several apply.
      "hover:border-ring focus-visible:border-primary",
      "aria-expanded:border-primary aria-invalid:border-input"
    ),
    "cn-select-trigger-icon":
      "size-4 h-6 text-ring data-popup-open:text-primary",
    "cn-select-value": "flex flex-1 px-2 pl-4 text-left",
    "cn-select-content": addTo(
      "cn-select-content",
      "rounded-t-none bg-ring p-2 shadow-primary/50"
    ),
    // Each of these meets a class of the rule above.
    "cn-select-content-logical": addTo(
      "cn-select-content-logical",
      "rounded-b-3xl bg-muted pt-4 text-primary shadow-lg ring-ring"
    ),
    "cn-select-group": "",
    "cn-select-label": "px-1.5 py-1 pl-6 text-xs md:text-lg",
    "cn-select-item": addTo(
      "cn-select-item",
      "gap-4 px-2 pr-10 aria-selected:bg-primary/20 focus:bg-ring",
      "focus:aria-selected:bg-accent data-disabled:opacity-80"
    ),
    "cn-select-item-text": "flex flex-1 gap-2 gap-x-6",
    "cn-select-item-indicator": "",
    "cn-select-separator": "-mx-1 my-1 mt-4 h-px bg-border dark:bg-ring",
    "cn-select-scroll-up-button": addTo(
      "cn-select-scroll-up-button",
      "pt-4 hover:bg-ring dark:hover:bg-primary"
    ),
    "cn-select-scroll-down-button": "",
  },
  conflicting: {
    "cn-select-trigger": addTo(
      "cn-select-trigger",
      "grid w-64 items-start justify-start whitespace-normal outline-2",
      "outline-ring disabled:cursor-wait [&_svg]:shrink",
      "*:data-[slot=select-value]:block"
    ),
    "cn-select-trigger-icon": addTo(
      "cn-select-trigger-icon",
      "pointer-events-auto"
    ),
    "cn-select-content": addTo(
      "cn-select-content",
      "static z-10 max-h-20 w-80 overflow-visible"
    ),
    "cn-select-content-logical": addTo(
      "cn-select-content-logical",
      "origin-top-left overflow-x-auto"
    ),
    "cn-select-item": addTo(
      "cn-select-item",
      "absolute w-20 flex-col items-end outline-2 outline-ring",
      "data-disabled:pointer-events-auto [&_svg]:shrink"
    ),
    "cn-select-item-text": addTo(
      "cn-select-item-text",
      "shrink whitespace-normal"
    ),
    "cn-select-separator": addTo("cn-select-separator", "pointer-events-auto"),
    "cn-select-scroll-up-button": addTo(
      "cn-select-scroll-up-button",
      "sticky top-4 w-20"
    ),
    "cn-select-scroll-down-button": addTo(
      "cn-select-scroll-down-button",
      "relative inset-y-2 w-20"
    ),
  },
}
