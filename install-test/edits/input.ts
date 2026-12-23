import { addTo } from "../starting-design"
import type { ComponentEdits } from "./component-edits"

export const input: ComponentEdits = {
  edited: {
    "cn-input": addTo(
      "cn-input",
      "h-11 border-2 px-4 shadow-md",
      "placeholder:text-primary/70 placeholder:italic",
      "file:h-8 file:bg-accent file:text-primary",
      "hover:border-primary/60 hover:placeholder:text-ring",
      "focus-visible:ring-4 disabled:opacity-30 aria-invalid:bg-destructive/10"
    ),
  },
  overlapping: {
    "cn-input": addTo(
      "cn-input",
      "px-1 pl-6 text-lg leading-none md:text-xs dark:bg-muted",
      "placeholder:opacity-50 file:border-2 file:hover:bg-accent",
      // The last of these in Tailwind's order wins when several apply.
      "hover:border-ring focus-visible:border-primary aria-invalid:border-input"
    ),
  },
  conflicting: {
    "cn-input": addTo(
      "cn-input",
      "w-40 min-w-20 outline-2 outline-ring file:block",
      "disabled:pointer-events-auto disabled:cursor-wait"
    ),
  },
}
