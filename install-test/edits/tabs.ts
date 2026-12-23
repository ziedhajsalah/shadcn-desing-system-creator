import { addTo } from "../starting-design"
import type { ComponentEdits } from "./component-edits"

export const tabs: ComponentEdits = {
  edited: {
    "cn-tabs": "gap-6",
    "cn-tabs-list": addTo(
      "cn-tabs-list",
      "p-1.5 text-primary group-data-horizontal/tabs:h-12"
    ),
    // The bar's background, which was the one edit that did not work in the
    // prototype.
    "cn-tabs-list-variant-default":
      "bg-primary/20 shadow-sm dark:bg-destructive/40",
    "cn-tabs-list-variant-line": "gap-3 bg-accent dark:bg-ring/30",
    "cn-tabs-trigger": addTo(
      "cn-tabs-trigger",
      "px-4 font-semibold hover:bg-background/50 focus-visible:ring-4",
      "aria-disabled:opacity-30 data-active:text-primary data-active:shadow-md",
      "after:bg-primary group-data-horizontal/tabs:after:h-1"
    ),
    "cn-tabs-content": "rounded-lg bg-muted p-4 text-base focus-visible:ring-2",
  },
  overlapping: {
    "cn-tabs": "gap-2 gap-x-6 data-vertical:gap-0",
    // The background shows where no variant has one.
    "cn-tabs-list": addTo(
      "cn-tabs-list",
      "gap-2 bg-ring pl-3 dark:bg-destructive/40"
    ),
    "cn-tabs-list-variant-default": "",
    "cn-tabs-list-variant-line": addTo(
      "cn-tabs-list-variant-line",
      "rounded-t-lg p-0 group-data-horizontal/tabs:h-16"
    ),
    "cn-tabs-trigger": addTo(
      "cn-tabs-trigger",
      "bg-accent hover:data-active:bg-ring data-active:bg-primary/20",
      "group-data-vertical/tabs:pl-6 after:hover:opacity-50"
    ),
    "cn-tabs-content": "p-4 pt-0 text-xs md:text-lg",
  },
  conflicting: {
    "cn-tabs": "inline-grid data-horizontal:flex-row",
    "cn-tabs-list": addTo(
      "cn-tabs-list",
      "flex w-full items-end group-data-vertical/tabs:flex-row"
    ),
    "cn-tabs-list-variant-line": addTo(
      "cn-tabs-list-variant-line",
      "justify-end"
    ),
    "cn-tabs-trigger": addTo(
      "cn-tabs-trigger",
      "static flex-none whitespace-normal group-data-vertical/tabs:w-20",
      // The component places its line in a class list of its own.
      "after:static after:transition-none",
      "group-data-horizontal/tabs:after:bottom-0",
      "group-data-vertical/tabs:after:w-2"
    ),
    "cn-tabs-content": addTo(
      "cn-tabs-content",
      "flex-none outline-2 outline-ring"
    ),
  },
}
