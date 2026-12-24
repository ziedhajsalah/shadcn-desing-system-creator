import type { Catalog, SharedTokenId } from "@/domain/catalog"
import type { TokenId } from "@/domain/edit-design"
import { readFontChoice } from "@/domain/font-choice"
import { readColorToken, readSharedToken } from "@/domain/read-token"
import { resolveDesign } from "@/domain/resolve-design"
import type { BuiltDesign } from "./built-design"
import type { ThemeChange, ThemeGroup } from "./design-changes"

/** The variables that look different. A colour can have another text for the same. */
export function compareThemes(
  before: BuiltDesign,
  after: BuiltDesign
): Array<ThemeChange> {
  const oldTokens = resolveDesign(before.design, before.catalog).tokens
  const newTokens = resolveDesign(after.design, after.catalog).tokens

  function compareGroup<TId extends TokenId>(
    group: ThemeGroup,
    oldValues: Readonly<Record<TId, string>>,
    newValues: Readonly<Record<TId, string>>,
    look: (id: TId, value: string, catalog: Catalog) => string
  ): Array<ThemeChange> {
    return (Object.keys(newValues) as Array<TId>).flatMap((id) => {
      const from = oldValues[id]
      const to = newValues[id]
      const isSame =
        look(id, from, before.catalog) === look(id, to, after.catalog)
      if (isSame) return []
      // An upgrade keeps every other value of the person, so that looks the same.
      const isEditLost = Object.hasOwn(before.design.tokens[group], id)
      return [{ group, id, from, to, isEditLost }]
    })
  }

  return [
    ...compareGroup("shared", oldTokens.shared, newTokens.shared, sharedLook),
    ...compareGroup("light", oldTokens.light, newTokens.light, colorLook),
    ...compareGroup("dark", oldTokens.dark, newTokens.dark, colorLook),
  ]
}

/** The same text for two values that look the same, such as `10px` and `0.625rem`. */
function sharedLook(
  id: SharedTokenId,
  value: string,
  catalog: Catalog
): string {
  const choice = readFontChoice(value, catalog.fonts)
  if (choice.kind === "catalog") return choice.font.id
  const read = readSharedToken(id)(value, "", catalog)
  return read.ok ? read.value : value
}

function colorLook(_: string, value: string, catalog: Catalog): string {
  const read = readColorToken(value, "", catalog)
  return read.ok ? read.value : value
}
