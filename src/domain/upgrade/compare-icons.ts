import { resolveDesign } from "@/domain/resolve-design"
import type { BuiltDesign } from "./built-design"
import type { IconsChange } from "./design-changes"

export function compareIcons(
  before: BuiltDesign,
  after: BuiltDesign
): IconsChange | null {
  const from = resolveDesign(before.design, before.catalog).iconLibrary
  const to = resolveDesign(after.design, after.catalog).iconLibrary
  return from === to ? null : { from, to }
}
