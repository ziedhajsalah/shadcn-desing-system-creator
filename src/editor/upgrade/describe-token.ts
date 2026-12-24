import type { Catalog } from "@/domain/catalog"
import { readFontChoice } from "@/domain/font-choice"
import { toPixels } from "@/domain/pixels"
import type { ThemeChange } from "@/domain/upgrade/design-changes"
import { tokenLabel } from "@/editor/theme/token-label"

/** Such as "Radius", or "Main colour in dark". */
export function nameToken({ group, id }: ThemeChange): string {
  return group === "shared" ? tokenLabel(id) : `${tokenLabel(id)} in ${group}`
}

/** A value of a theme variable, in the way that the editor shows it. */
export function describeValue(
  { id }: ThemeChange,
  value: string,
  { fonts }: Catalog
): string {
  if (id.startsWith("font-")) {
    const choice = readFontChoice(value, fonts)
    if (choice.kind === "catalog") return choice.font.label
    return choice.kind === "same-as-body" ? "Same as body" : "System default"
  }
  const pixels = toPixels(value)
  return pixels === null ? value : `${pixels}px`
}
