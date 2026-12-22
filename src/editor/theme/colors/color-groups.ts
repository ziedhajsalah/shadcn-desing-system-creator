import type { ColorTokenId } from "@/domain/catalog"

export interface ColorGroup {
  readonly id: string
  readonly label: string
  readonly colors: ReadonlyArray<{
    readonly id: ColorTokenId
    /** What it is for, in words that need no knowledge of shadcn. */
    readonly label: string
  }>
}

/**
 * All theme colours, by where they are seen. The first group has the brand
 * colour, which most people change first.
 */
export const COLOR_GROUPS: readonly [ColorGroup, ...Array<ColorGroup>] = [
  {
    id: "buttons",
    label: "Buttons, links, errors",
    colors: [
      { id: "primary", label: "Main colour" },
      { id: "primary-foreground", label: "Text on main colour" },
      { id: "secondary", label: "Secondary buttons" },
      { id: "secondary-foreground", label: "Text on secondary buttons" },
      { id: "destructive", label: "Errors and deleting" },
    ],
  },
  {
    id: "page",
    label: "Page and text",
    colors: [
      { id: "background", label: "Page" },
      { id: "foreground", label: "Text" },
      { id: "muted", label: "Muted areas" },
      { id: "muted-foreground", label: "Muted text" },
    ],
  },
  {
    id: "surfaces",
    label: "Cards and menus",
    colors: [
      { id: "card", label: "Cards" },
      { id: "card-foreground", label: "Text on cards" },
      { id: "popover", label: "Menus and dialogs" },
      { id: "popover-foreground", label: "Text on menus and dialogs" },
      { id: "accent", label: "Active menu item" },
      { id: "accent-foreground", label: "Text on active menu item" },
    ],
  },
  {
    id: "borders",
    label: "Borders and focus",
    colors: [
      { id: "border", label: "Borders" },
      { id: "input", label: "Field borders" },
      { id: "ring", label: "Focus ring" },
    ],
  },
  {
    id: "charts",
    label: "Charts",
    colors: [
      { id: "chart-1", label: "Chart 1" },
      { id: "chart-2", label: "Chart 2" },
      { id: "chart-3", label: "Chart 3" },
      { id: "chart-4", label: "Chart 4" },
      { id: "chart-5", label: "Chart 5" },
    ],
  },
  {
    id: "sidebar",
    label: "Sidebar",
    colors: [
      { id: "sidebar", label: "Sidebar" },
      { id: "sidebar-foreground", label: "Sidebar text" },
      { id: "sidebar-primary", label: "Sidebar main colour" },
      {
        id: "sidebar-primary-foreground",
        label: "Text on sidebar main colour",
      },
      { id: "sidebar-accent", label: "Active sidebar item" },
      {
        id: "sidebar-accent-foreground",
        label: "Text on active sidebar item",
      },
      { id: "sidebar-border", label: "Sidebar borders" },
      { id: "sidebar-ring", label: "Sidebar focus ring" },
    ],
  },
]

const LABELS = new Map(
  COLOR_GROUPS.flatMap(({ colors }) => colors).map(({ id, label }) => [
    id,
    label,
  ])
)

export function colorLabel(id: ColorTokenId): string {
  return LABELS.get(id) ?? id
}
