import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import type { ColorTokenId, ThemeTokens } from "@/domain/catalog"
import type { Color } from "./color"
import { CONTRAST_PAIRS, SURFACES } from "./contrast-pairs"
import type { ContrastPair } from "./contrast-pairs"
import { contrastRatio } from "./contrast-ratio"
import { readColor } from "./read-color"

/** WCAG AA for normal text. */
export const MIN_CONTRAST = 4.5

export interface LowContrast {
  readonly pair: ContrastPair
  /** Not rounded. */
  readonly ratio: number
  /**
   * The variables that decide the ratio. If none of them was edited, the low
   * contrast comes from the starting style and not from the user.
   */
  readonly causes: ReadonlyArray<ColorTokenId>
}

export type ColorScheme = "light" | "dark"

/**
 * The text and background pairs of a theme that are hard to read, for light and
 * for dark mode, in the order of `CONTRAST_PAIRS`. Only the pairs that the style
 * has count.
 *
 * A colour that cannot be read has no ratio, so its pairs are left out.
 */
export function findLowContrast(
  tokens: Pick<ThemeTokens, ColorScheme>,
  styleId: string
): Readonly<Record<ColorScheme, ReadonlyArray<LowContrast>>> {
  return {
    light: findIn("light", tokens.light, styleId),
    dark: findIn("dark", tokens.dark, styleId),
  }
}

function findIn(
  scheme: ColorScheme,
  tokens: ThemeTokens[ColorScheme],
  styleId: string
): ReadonlyArray<LowContrast> {
  const colors = readColors(tokens)
  return CONTRAST_PAIRS.filter((pair) => !pair.scheme || pair.scheme === scheme)
    .filter(({ styles }) => !styles || styles.includes(styleId))
    .map((pair) => worstCase(pair, colors))
    .filter((result) => result !== null)
    .filter(({ ratio }) => ratio < MIN_CONTRAST)
}

type Colors = ReadonlyMap<ColorTokenId, Color>

function readColors(tokens: ThemeTokens[ColorScheme]): Colors {
  const colors = new Map<ColorTokenId, Color>()
  for (const id of COLOR_TOKEN_IDS) {
    const color = readColor(tokens[id])
    if (color.ok) colors.set(id, color.value)
  }
  return colors
}

/** The lowest ratio of a pair on everything that can be behind it. */
function worstCase(pair: ContrastPair, colors: Colors): LowContrast | null {
  const text = colors.get(pair.text)
  if (!text) return null

  let worst: LowContrast | null = null
  for (const ids of stacksOf(pair)) {
    const layers = visibleLayers(ids, pair.backgroundOpacity, colors)
    if (!layers) return null
    const ratio = contrastRatio(
      withOpacity(text, pair.textOpacity),
      ...layers.map(({ color }) => color)
    )
    if (!worst || ratio < worst.ratio) {
      const causes = new Set([pair.text, ...layers.map(({ id }) => id)])
      worst = { pair, ratio, causes: [...causes] }
    }
  }
  return worst
}

/** Each way to stack a pair's background on the page, from the top down. */
function stacksOf({
  background,
  behind,
}: ContrastPair): ReadonlyArray<ReadonlySet<ColorTokenId>> {
  const isSurface = SURFACES.some((id) => id === background)
  const below = behind ? [behind] : isSurface ? [background] : SURFACES
  return below.map((id) => new Set([background, id, "background"]))
}

interface Layer {
  readonly id: ColorTokenId
  readonly color: Color
}

/** Stops at the first solid layer: nothing below it shows. */
function visibleLayers(
  ids: ReadonlySet<ColorTokenId>,
  topOpacity: number | undefined,
  colors: Colors
): ReadonlyArray<Layer> | null {
  const layers: Array<Layer> = []
  for (const id of ids) {
    const found = colors.get(id)
    if (!found) return null
    const color = layers.length === 0 ? withOpacity(found, topOpacity) : found
    layers.push({ id, color })
    if (color.alpha === 1) break
  }
  return layers
}

function withOpacity(color: Color, opacity = 1): Color {
  return { ...color, alpha: color.alpha * opacity }
}
