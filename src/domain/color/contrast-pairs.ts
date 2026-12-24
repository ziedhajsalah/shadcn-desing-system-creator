import type { ColorTokenId } from "@/domain/catalog"

/** A text colour and the background that shadcn's components show it on. */
export interface ContrastPair {
  readonly text: ColorTokenId
  /** For a class such as `text-foreground/60`. Left out when it is solid. */
  readonly textOpacity?: number
  readonly background: ColorTokenId
  /** For a class such as `bg-destructive/10`. Left out when it is solid. */
  readonly backgroundOpacity?: number
  /**
   * What is behind the background, which matters when it is see-through. Left
   * out when it can be any of `SURFACES`.
   */
  readonly behind?: ColorTokenId
  /** For a class with or without `dark:`. Left out when both modes use it. */
  readonly scheme?: "light" | "dark"
  /** The ids of the styles that have it. Left out when every style does. */
  readonly styles?: ReadonlyArray<string>
  /** Where to look for it, for people. */
  readonly seenIn: string
}

/** What components sit on. */
export const SURFACES = ["background", "card", "popover"] as const

/**
 * The pairs in the rules of shadcn's styles, `src/catalog/<version>/upstream/`.
 *
 * Not here, on purpose:
 * - Disabled text, icons, borders, rings and charts. WCAG asks for less there.
 * - Shades that show only on hover, such as `bg-primary/80`. How strong they are
 *   belongs to a component's rule, not to the theme.
 */
export const CONTRAST_PAIRS: ReadonlyArray<ContrastPair> = [
  ...onEverySurface("foreground", "Text"),
  ...onEverySurface("muted-foreground", "Descriptions, labels, placeholders"),
  ...onEverySurface("primary", "Links"),
  ...onEverySurface("destructive", "Error messages"),
  { text: "card-foreground", background: "card", seenIn: "Cards" },
  {
    text: "card-foreground",
    background: "muted",
    backgroundOpacity: 0.5,
    behind: "card",
    seenIn: "Card footers",
  },
  {
    text: "popover-foreground",
    background: "popover",
    seenIn: "Dialogs, menus",
  },
  {
    text: "popover-foreground",
    background: "muted",
    backgroundOpacity: 0.5,
    behind: "popover",
    seenIn: "Dialog footers",
  },
  {
    text: "primary-foreground",
    background: "primary",
    seenIn: "Main buttons and badges",
  },
  {
    text: "secondary-foreground",
    background: "secondary",
    seenIn: "Secondary buttons and badges",
  },
  {
    text: "accent-foreground",
    background: "accent",
    seenIn: "The active item of a menu",
  },
  {
    text: "foreground",
    background: "muted",
    seenIn: "Outline and ghost buttons on hover",
  },
  {
    text: "muted-foreground",
    background: "muted",
    seenIn: "Outline badges on hover, key hints, avatars",
  },
  // There is no "destructive-foreground". The text has the same colour as its
  // background, which is a light tint.
  {
    text: "destructive",
    background: "destructive",
    backgroundOpacity: 0.1,
    scheme: "light",
    seenIn: "Destructive buttons and badges",
  },
  {
    text: "destructive",
    background: "destructive",
    backgroundOpacity: 0.2,
    scheme: "dark",
    seenIn: "Destructive buttons and badges",
  },
  {
    text: "destructive",
    textOpacity: 0.9,
    background: "card",
    seenIn: "Descriptions in error alerts",
  },
  // Inactive tabs use "muted-foreground" in dark mode, which is above.
  {
    text: "foreground",
    textOpacity: 0.6,
    background: "muted",
    scheme: "light",
    seenIn: "Inactive tabs",
  },
  {
    text: "foreground",
    textOpacity: 0.6,
    background: "background",
    scheme: "light",
    seenIn: "Inactive tabs with a line",
  },
  // In light mode most styles have no background in their fields.
  ...inFields({ backgroundOpacity: 0.3, scheme: "dark" }),
  ...inFields({ backgroundOpacity: 0.3, scheme: "light", styles: ["maia"] }),
  ...inFields({ backgroundOpacity: 0.2, scheme: "light", styles: ["mira"] }),
  ...inFields({ backgroundOpacity: 0.5, styles: ["luma", "rhea"] }),
  {
    text: "sidebar-foreground",
    background: "sidebar",
    seenIn: "The sidebar",
  },
  {
    text: "sidebar-foreground",
    textOpacity: 0.7,
    background: "sidebar",
    seenIn: "Group titles in the sidebar",
  },
  {
    text: "sidebar-accent-foreground",
    background: "sidebar-accent",
    seenIn: "The active item of the sidebar",
  },
  {
    text: "sidebar-primary-foreground",
    background: "sidebar-primary",
    seenIn: "Logos and badges in the sidebar",
  },
]

/** For text in a component that has no background of its own. */
function onEverySurface(
  text: ColorTokenId,
  seenIn: string
): ReadonlyArray<ContrastPair> {
  return SURFACES.map((background) => ({ text, background, seenIn }))
}

function inFields(
  where: Pick<ContrastPair, "backgroundOpacity" | "scheme" | "styles">
): ReadonlyArray<ContrastPair> {
  const background = "input"
  return [
    {
      text: "foreground",
      background,
      ...where,
      seenIn: "Text fields, outline buttons",
    },
    {
      text: "muted-foreground",
      background,
      ...where,
      seenIn: "Placeholders in text fields",
    },
  ]
}
