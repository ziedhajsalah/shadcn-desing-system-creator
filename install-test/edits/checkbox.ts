import { addTo } from "../starting-design"
import type { ComponentEdits } from "./component-edits"

export const checkbox: ComponentEdits = {
  edited: {
    "cn-checkbox": addTo(
      "cn-checkbox",
      "size-6 rounded-full border-2 shadow-sm",
      "hover:border-primary focus-visible:ring-4 data-disabled:opacity-40",
      "aria-invalid:bg-destructive/10 data-checked:shadow-md",
      "after:bg-ring/10"
    ),
    "cn-checkbox-indicator":
      "text-background data-disabled:text-ring [&>svg]:size-5",
  },
  overlapping: {
    "cn-checkbox": addTo(
      "cn-checkbox",
      "h-8 px-1 hover:bg-accent hover:data-checked:bg-ring",
      "focus-visible:border-primary dark:data-checked:bg-destructive"
    ),
    "cn-checkbox-indicator": "",
  },
  conflicting: {
    "cn-checkbox": addTo(
      "cn-checkbox",
      "static shrink outline-2 outline-ring",
      "after:static after:inset-0 after:-inset-x-1"
    ),
    "cn-checkbox-indicator": addTo(
      "cn-checkbox-indicator",
      "flex place-content-start transition-colors"
    ),
  },
}
