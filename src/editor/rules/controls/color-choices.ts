import type { ColorTokenId } from "@/domain/catalog"
import { COLOR_GROUPS } from "@/editor/theme/colors/color-groups"
import type { ColorValue, FixedColor } from "@/properties/color"

export interface ColorChoice {
  readonly id: ColorValue["color"]
  readonly label: string
}

/** In the way of Base UI's combobox, which hides a group without a match. */
export interface ColorChoiceGroup {
  readonly value: string
  readonly items: ReadonlyArray<ColorChoice>
}

const FIXED: ReadonlyArray<ColorChoice & { readonly id: FixedColor }> = [
  { id: "black", label: "Black" },
  { id: "white", label: "White" },
]

/** The groups and names of the Colours section, so that both lists read the same. */
export const COLOR_CHOICES: ReadonlyArray<ColorChoiceGroup> = [
  ...COLOR_GROUPS.map(({ label, colors }) => ({ value: label, items: colors })),
  { value: "Same in light and dark", items: FIXED },
  {
    value: "Nothing",
    items: [{ id: "transparent", label: "No colour" }],
  },
]

const ALL = COLOR_CHOICES.flatMap(({ items }) => items)

export function colorChoice(id: ColorValue["color"]): ColorChoice {
  return ALL.find((choice) => choice.id === id) ?? { id, label: id }
}

export function isThemeColor(
  id: ColorTokenId | FixedColor
): id is ColorTokenId {
  return !FIXED.some((fixed) => fixed.id === id)
}

/** Finds a colour by any words of its name, or by the name of its variable. */
export function matchesColor(
  { id, label }: ColorChoice,
  query: string
): boolean {
  const text = `${label} ${id}`.toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .every((word) => text.includes(word))
}
