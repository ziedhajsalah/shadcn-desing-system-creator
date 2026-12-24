import { addTo } from "../starting-design"
import type { ComponentEdits } from "./component-edits"

export const dialog: ComponentEdits = {
  edited: {
    "cn-dialog-overlay": addTo(
      "cn-dialog-overlay",
      "bg-primary/40 supports-backdrop-filter:backdrop-blur-md"
    ),
    "cn-dialog-content": addTo(
      "cn-dialog-content",
      "gap-6 rounded-3xl border-2 p-8 shadow-xl sm:max-w-md"
    ),
    // The close button is a Button too, so these meet Button's own rules.
    "cn-dialog-close": "absolute top-4 left-4 size-10 rounded-full",
    "cn-dialog-header": "gap-4 text-center",
    "cn-dialog-footer": "-mx-8 -mb-8 gap-4 bg-accent p-6",
    "cn-dialog-title": "text-2xl leading-tight font-bold",
    "cn-dialog-description": addTo(
      "cn-dialog-description",
      "text-base *:[a]:text-primary"
    ),
  },
  overlapping: {
    "cn-dialog-overlay": addTo(
      "cn-dialog-overlay",
      "bg-ring/50 supports-backdrop-filter:backdrop-blur-none dark:bg-primary/20"
    ),
    "cn-dialog-content": addTo(
      "cn-dialog-content",
      "max-w-xs gap-x-8 rounded-t-none p-2 pt-8 text-lg md:text-xs dark:bg-muted"
    ),
    // Each of these meets a class of the variant or the size that it has as a
    // Button, and the last two one of Button's base rule.
    "cn-dialog-close": addTo(
      "cn-dialog-close",
      "size-12 rounded-b-xl bg-muted! hover:bg-ring hover:text-primary",
      "focus-visible:border-primary focus-visible:ring-4"
    ),
    "cn-dialog-header": "",
    "cn-dialog-footer": addTo(
      "cn-dialog-footer",
      "rounded-bl-none border-y-4 px-8 gap-x-6"
    ),
    "cn-dialog-title": addTo("cn-dialog-title", "text-lg/loose md:text-xl"),
    "cn-dialog-description": addTo(
      "cn-dialog-description",
      "text-xs md:text-lg *:[a]:no-underline *:[a]:hover:text-ring"
    ),
  },
  conflicting: {
    "cn-dialog-overlay": addTo("cn-dialog-overlay", "absolute inset-x-4 z-10"),
    "cn-dialog-content": addTo(
      "cn-dialog-content",
      "relative inset-x-0 w-80 translate-y-0 outline-2 outline-ring"
    ),
    // These win from Button's own classes, because they come last.
    "cn-dialog-close": addTo(
      "cn-dialog-close",
      "inline-grid shrink items-end justify-start whitespace-normal"
    ),
    "cn-dialog-header": addTo("cn-dialog-header", "grid flex-row items-end"),
    "cn-dialog-footer": addTo(
      "cn-dialog-footer",
      "grid flex-row items-end sm:flex-col sm:justify-start"
    ),
    // The component has a font of its own. Both classes stay.
    "cn-dialog-title": addTo("cn-dialog-title", "font-mono"),
  },
}
