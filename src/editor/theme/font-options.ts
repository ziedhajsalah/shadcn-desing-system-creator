import { FONT_TYPES } from "@/domain/catalog"
import type { CatalogFont, FontType } from "@/domain/catalog"

/** One thing to choose in a font select. */
export interface FontOption {
  /** What the font variable is set to. */
  readonly value: string
  readonly label: string
}

export interface FontOptionGroup {
  readonly label?: string
  readonly items: ReadonlyArray<FontOption>
}

const TYPE_LABELS: Readonly<Record<FontType, string>> = {
  sans: "Sans serif",
  serif: "Serif",
  mono: "Monospace",
}

/** A group for each type, without the types that none of the fonts has. */
export function groupByType(
  fonts: ReadonlyArray<CatalogFont>
): ReadonlyArray<FontOptionGroup> {
  return FONT_TYPES.map((type) => ({
    label: TYPE_LABELS[type],
    items: fonts.filter((font) => font.type === type),
  })).filter(({ items }) => items.length > 0)
}

/** The fonts for code, for a style that starts with `startValue`. */
export function listCodeFonts(
  startValue: string,
  fonts: ReadonlyArray<CatalogFont>
): ReadonlyArray<FontOptionGroup> {
  const groups = groupByType(fonts.filter(({ type }) => type === "mono"))
  // Most styles start with the system fonts that Tailwind lists. Lyra has a font.
  return hasOption(groups, startValue)
    ? groups
    : [{ items: [{ value: startValue, label: "System default" }] }, ...groups]
}

export function hasOption(
  groups: ReadonlyArray<FontOptionGroup>,
  value: string
): boolean {
  return groups.some(({ items }) =>
    items.some((option) => option.value === value)
  )
}
