import { addTo } from "../starting-design"
import type { ComponentEdits } from "./component-edits"

export const card: ComponentEdits = {
  edited: {
    "cn-card": addTo(
      "cn-card",
      "rounded-3xl border-2 shadow-md [--card-spacing:--spacing(6)]"
    ),
    // The rule has a class for a header with a line below it.
    "cn-card-header": addTo(
      "cn-card-header",
      "gap-3 border-b group-data-[size=sm]/card:gap-0"
    ),
    "cn-card-title": "text-2xl font-bold tracking-tight text-primary",
    "cn-card-description": addTo(
      "cn-card-description",
      "leading-loose group-data-[size=sm]/card:text-xs"
    ),
    "cn-card-content": "px-8 text-primary/80",
    "cn-card-footer":
      "border-t-4 bg-accent p-6 shadow-lg group-data-[size=sm]/card:p-2",
  },
  overlapping: {
    "cn-card": addTo(
      "cn-card",
      "p-2 pt-6 text-lg data-[size=sm]:gap-0 dark:bg-muted"
    ),
    "cn-card-header": "",
    "cn-card-title": addTo(
      "cn-card-title",
      "text-xs/loose group-data-[size=sm]/card:text-lg"
    ),
    "cn-card-description": "text-xs text-ring md:text-base",
    "cn-card-content": addTo(
      "cn-card-content",
      "pl-1 group-data-[size=sm]/card:px-2"
    ),
    "cn-card-footer": addTo("cn-card-footer", "rounded-t-xl border-0 pt-2"),
  },
  conflicting: {
    "cn-card": addTo("cn-card", "grid flex-row"),
    "cn-card-header": addTo(
      "cn-card-header",
      "flex auto-rows-max items-end has-data-[slot=card-description]:grid-rows-1"
    ),
    // The component has a font of its own. Both classes stay.
    "cn-card-title": addTo("cn-card-title", "font-mono"),
    "cn-card-footer": addTo("cn-card-footer", "inline-block items-end"),
  },
}
