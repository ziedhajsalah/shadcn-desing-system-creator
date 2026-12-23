import { currentCatalog } from "@/catalog"
import type { RuleId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { formatShadow } from "@/domain/shadow/format-shadow"
import { readShadow } from "@/domain/shadow/read-shadow"
import { startingStyle } from "@/domain/starting-style"
import { findFont } from "../e2e/support/fonts"

/*
 * The designs to compare. Those for the install command do not change a font,
 * because it does not bring fonts yet.
 */

export const unedited = createDesign(currentCatalog, "nova", "Unedited")

export const edited: DesignSystem = {
  ...unedited,
  name: "Edited",
  tokens: {
    shared: {
      radius: "1.25rem",
      spacing: "0.3125rem",
      "shadow-sm": shadow("0 1px 3px #0f08, 0 2px 6px -1px #00f4"),
      "shadow-md": shadow("4px 4px 0 rgb(255 0 0 / 40%)"),
      "shadow-lg": shadow("inset 0 2px 4px #0003, -3px 10px 15px -3px #0004"),
      "shadow-xl": shadow("none"),
    },
    light: { primary: "oklch(0.6 0.2 30)" },
    dark: { primary: "oklch(0.8 0.1 200)" },
  },
  rules: {
    "cn-button": addTo("cn-button", "border-2 font-semibold tracking-wide"),
    "cn-button-variant-default": "bg-primary/90 text-background shadow-md",
    "cn-button-variant-outline": addTo(
      "cn-button-variant-outline",
      "shadow-sm"
    ),
    "cn-button-variant-secondary": addTo(
      "cn-button-variant-secondary",
      "shadow-lg shadow-red-500 hover:shadow-md"
    ),
    // No shadow, but still a ring when it has the focus.
    "cn-button-variant-ghost": addTo("cn-button-variant-ghost", "shadow-xl"),
    "cn-button-variant-link": addTo("cn-button-variant-link", "shadow-sm/50"),
    "cn-button-size-default": "h-11 gap-2 px-6",

    // Every rule of Select and of Dialog, and a look for every state.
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
}

/**
 * Rules that set the same property. Button has their classes in one list, where a
 * later class replaces an earlier one.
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
    // The first class always wins, so the underline is all that hover changes.
    "cn-button-variant-ghost": "bg-accent! hover:bg-muted hover:underline",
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

/**
 * Classes that meet those in Button's own source, such as `justify-center`. The
 * visual controls do not write them. They come from the "Other classes" field.
 */
export const conflicting: DesignSystem = {
  ...unedited,
  name: "Conflicts with Button's own classes",
  rules: {
    "cn-button": addTo(
      "cn-button",
      // Button's own classes replace the first two.
      "block transition-none",
      "focus-visible:outline-solid disabled:pointer-events-auto",
      // Not a class that `cn` can compare with the h-* of a size. Both stay.
      "[height:40px]"
    ),
    "cn-button-variant-default": addTo(
      "cn-button-variant-default",
      "inline-grid justify-items-end"
    ),
    "cn-button-variant-outline": addTo(
      "cn-button-variant-outline",
      "select-text outline-2 outline-ring"
    ),
    "cn-button-variant-ghost": addTo(
      "cn-button-variant-ghost",
      "transition-colors"
    ),
    "cn-button-variant-link": addTo(
      "cn-button-variant-link",
      "[&_svg]:pointer-events-auto [transition-property:height]"
    ),
    "cn-button-size-default": addTo("cn-button-size-default", "items-end"),
    "cn-button-size-sm": addTo("cn-button-size-sm", "whitespace-normal"),
    "cn-button-size-lg": addTo("cn-button-size-lg", "justify-start"),
    "cn-button-size-icon": addTo("cn-button-size-icon", "shrink grow"),
  },
}

/**
 * For the CSS to paste. It changes every kind of theme variable, and two colours
 * in one mode only. Nova's Button has one font, so two variants get the others.
 */
export const themed: DesignSystem = {
  ...edited,
  name: "Themed",
  tokens: {
    shared: {
      ...edited.tokens.shared,
      // The heading font follows it.
      "font-sans": findFont("lora").value,
      "font-mono": findFont("jetbrains-mono").value,
    },
    light: { primary: "oklch(0.6 0.2 30)" },
    dark: { secondary: "oklch(0.4 0.1 200)" },
  },
  rules: {
    ...edited.rules,
    "cn-button-variant-outline": addTo(
      "cn-button-variant-outline",
      "font-heading shadow-sm"
    ),
    "cn-button-variant-destructive": addTo(
      "cn-button-variant-destructive",
      "font-mono shadow-md"
    ),
  },
}

/** The class list of a rule in the unedited design, and more classes. */
export function addTo(ruleId: RuleId, ...classes: Array<string>): string {
  const { rules } = startingStyle(unedited, currentCatalog)
  return [rules[ruleId], ...classes].join(" ")
}

/** A shadow as the editor writes it into a design. */
function shadow(text: string): string {
  const result = readShadow(text)
  if (!result.ok) throw new Error(result.error.message)
  return formatShadow(result.value)
}
