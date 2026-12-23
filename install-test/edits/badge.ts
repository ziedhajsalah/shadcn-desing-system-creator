import { addTo } from "../starting-design"
import type { ComponentEdits } from "./component-edits"

export const badge: ComponentEdits = {
  edited: {
    "cn-badge": addTo(
      "cn-badge",
      "h-7 gap-2 rounded-md px-3 tracking-wide",
      "focus-visible:ring-4 aria-invalid:ring-4"
    ),
    "cn-badge-variant-default": "bg-primary/80 text-background hover:underline",
    "cn-badge-variant-secondary": addTo(
      "cn-badge-variant-secondary",
      "shadow-sm shadow-red-500"
    ),
    "cn-badge-variant-destructive":
      "bg-destructive text-background focus-visible:ring-destructive",
    "cn-badge-variant-outline": addTo(
      "cn-badge-variant-outline",
      "border-2 border-primary [a]:hover:border-ring"
    ),
    "cn-badge-variant-ghost": addTo(
      "cn-badge-variant-ghost",
      "hover:shadow-md"
    ),
    "cn-badge-variant-link": addTo("cn-badge-variant-link", "font-bold"),
  },
  overlapping: {
    "cn-badge": addTo(
      "cn-badge",
      "bg-muted pl-6 hover:bg-ring focus-visible:border-primary dark:bg-input"
    ),
    "cn-badge-variant-default": addTo(
      "cn-badge-variant-default",
      "px-1 text-sm"
    ),
    "cn-badge-variant-secondary": "",
    "cn-badge-variant-destructive": addTo(
      "cn-badge-variant-destructive",
      "border-t-4 aria-invalid:border-primary"
    ),
    "cn-badge-variant-outline": addTo("cn-badge-variant-outline", "h-[30px]"),
    "cn-badge-variant-ghost": "bg-accent! hover:bg-muted",
    "cn-badge-variant-link": addTo("cn-badge-variant-link", "rounded-t-none"),
  },
  conflicting: {
    "cn-badge": addTo("cn-badge", "flex w-20 overflow-visible"),
    "cn-badge-variant-default": addTo(
      "cn-badge-variant-default",
      "items-end justify-start"
    ),
    "cn-badge-variant-outline": addTo(
      "cn-badge-variant-outline",
      "shrink whitespace-normal"
    ),
  },
}
