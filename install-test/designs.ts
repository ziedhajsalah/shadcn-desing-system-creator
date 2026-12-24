import { GONE_FONT } from "@/catalog/test-version/create-test-catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { setColorToken, setRule, setSharedToken } from "@/domain/edit-design"
import { formatShadow } from "@/domain/shadow/format-shadow"
import { readShadow } from "@/domain/shadow/read-shadow"
import { findFont } from "../e2e/support/fonts"
import { olderDesign } from "../e2e/support/older-version"
import { editsFor } from "./edits"
import { addTo, unedited } from "./starting-design"

/*
 * The designs to compare. The rules of the components other than Button are in
 * `edits/`.
 */

export { unedited }

export const edited: DesignSystem = {
  ...unedited,
  name: "Edited",
  tokens: {
    shared: {
      "font-sans": findFont("figtree").value,
      "font-heading": findFont("instrument-serif").value,
      "font-mono": findFont("geist-mono").value,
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
    ...editsFor("edited"),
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
  },
}

/**
 * Rules that set the same property. A component has their classes in one list,
 * where a later class replaces an earlier one.
 */
export const overlapping: DesignSystem = {
  ...unedited,
  name: "Overlapping rules",
  rules: {
    ...editsFor("overlapping"),
    "cn-button": addTo(
      "cn-button",
      // Each of these meets a class of a variant or a size below.
      "px-4 pl-6 leading-none shadow-md md:text-sm dark:bg-muted",
      "hover:bg-ring aria-expanded:bg-ring",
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
    "cn-button-variant-destructive": addTo(
      "cn-button-variant-destructive",
      "rounded-b-none pl-1"
    ),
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
 * Classes that meet those in a component's own source, such as `justify-center`.
 * The visual controls do not write them. They come from the "Other classes" field.
 */
export const conflicting: DesignSystem = {
  ...unedited,
  name: "Conflicts with the classes of components",
  rules: {
    ...editsFor("conflicting"),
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

const { "font-heading": _, ...editedExceptHeading } = edited.tokens.shared

/**
 * For the CSS to paste. It changes every kind of theme variable, and two colours
 * in one mode only. Nova's Button has one font, so two variants get the others.
 */
export const themed: DesignSystem = {
  ...edited,
  name: "Themed",
  tokens: {
    shared: {
      // The heading font follows the body's.
      ...editedExceptHeading,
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

/**
 * Of an older version. It changes what is different there: a font, the padding of
 * the button and a variant of the badge, which the newest version does not have.
 */
export const older: DesignSystem = olderDesign(
  "Older version",
  setSharedToken("font-sans", GONE_FONT.value),
  setColorToken("dark", "primary", "oklch(0.8 0.1 200)"),
  setRule("cn-button-size-default", "h-12 px-5 hover:px-6"),
  setRule("cn-badge-variant-plain", "bg-muted px-3 font-semibold hover:bg-ring")
)

/** A shadow as the editor writes it into a design. */
function shadow(text: string): string {
  const result = readShadow(text)
  if (!result.ok) throw new Error(result.error.message)
  return formatShadow(result.value)
}
