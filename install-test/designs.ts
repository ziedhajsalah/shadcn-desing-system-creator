import { currentCatalog } from "@/catalog"
import type { RuleId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { startingStyle } from "@/domain/starting-style"

/**
 * The designs to compare. None changes a font, because an install does not bring
 * fonts yet.
 */
export const unedited = createDesign(currentCatalog, "nova", "Unedited")

export const edited: DesignSystem = {
  ...unedited,
  name: "Edited",
  tokens: {
    shared: {
      radius: "1.25rem",
      spacing: "0.3125rem",
      "shadow-md": "4px 4px 0 0 rgb(255 0 0)",
    },
    light: { primary: "oklch(0.6 0.2 30)" },
    dark: { primary: "oklch(0.8 0.1 200)" },
  },
  rules: {
    "cn-button": addTo("cn-button", "border-2 font-semibold tracking-wide"),
    "cn-button-variant-default": "bg-primary/90 text-background shadow-md",
    "cn-button-size-default": "h-11 gap-2 px-6",
  },
}

/**
 * Rules that set the same property. An installed Button has their classes in one
 * list, and in the preview each rule is CSS of its own.
 */
export const overlapping: DesignSystem = {
  ...unedited,
  name: "Overlapping rules",
  rules: {
    "cn-button": addTo(
      "cn-button",
      // Each of these meets a class of a variant or a size below.
      "px-4 pl-6 leading-none shadow-md md:text-sm dark:bg-muted",
      // The component's own justify-center comes after its base rule.
      "justify-end"
    ),

    "cn-button-variant-default": addTo(
      "cn-button-variant-default",
      "opacity-90 shadow-primary/50 hover:shadow-lg"
    ),
    "cn-button-variant-outline": addTo(
      "cn-button-variant-outline",
      "border-t-4 hover:border-primary"
    ),
    "cn-button-variant-secondary": "",
    "cn-button-variant-ghost": "bg-accent! hover:bg-muted",
    "cn-button-variant-link": addTo(
      "cn-button-variant-link",
      "size-16 [&:hover]:text-ring"
    ),

    "cn-button-size-xs": "h-6 px-2 text-xs",
    "cn-button-size-sm": "h-[30px] pr-2 text-[13px] hover:border-ring",
    "cn-button-size-default": addTo(
      "cn-button-size-default",
      "focus-visible:border-primary focus-visible:ring-4"
    ),
    "cn-button-size-lg": "h-12 pl-8 text-lg hover:bg-accent",
    "cn-button-size-icon": "size-8 data-popup-open:bg-ring",
    "cn-button-size-icon-xs": "",
    "cn-button-size-icon-sm":
      "size-7 rounded-t-none [&>svg]:size-5 [&_svg]:rotate-45",
    "cn-button-size-icon-lg": "size-9 rounded-[7px] bg-[#ff5500]/50 md:size-12",
  },
}

/** The class list of a rule in the unedited design, and more classes. */
export function addTo(ruleId: RuleId, ...classes: Array<string>): string {
  const { rules } = startingStyle(unedited, currentCatalog)
  return [rules[ruleId], ...classes].join(" ")
}
