import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import type { ColorTokenId, ThemeTokens } from "@/domain/catalog"
import { readColor } from "./read-color"
import { fitsSrgb } from "./srgb"

/**
 * The colours of a theme that an sRGB screen shows differently, in light or in
 * dark. A colour that cannot be read is left out.
 */
export function findOutsideSrgb({
  light,
  dark,
}: Pick<ThemeTokens, "light" | "dark">): ReadonlyArray<ColorTokenId> {
  return COLOR_TOKEN_IDS.filter((id) =>
    [light[id], dark[id]].some((text) => {
      const color = readColor(text)
      return color.ok && !fitsSrgb(color.value)
    })
  )
}
