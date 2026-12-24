import type { ColorTokenId, ThemeTokens } from "@/domain/catalog"
import { findLowContrast } from "./find-low-contrast"
import type { ColorScheme, LowContrast } from "./find-low-contrast"

/** A text colour that is hard to read, in one mode. */
export interface ContrastWarning {
  readonly scheme: ColorScheme
  readonly text: ColorTokenId
  /** Where it is hardest to read. */
  readonly worst: LowContrast
  /** Where else it is too hard to read. */
  readonly others: ReadonlyArray<LowContrast>
  /**
   * The ratio of `worst` in the starting style. Only there when that was too low
   * as well, and the person changed one of the colours since.
   */
  readonly startRatio?: number
}

export interface ContrastWarnings {
  /** With at least one colour that the person changed. */
  readonly own: ReadonlyArray<ContrastWarning>
  /** The same as in the starting style. */
  readonly fromStart: ReadonlyArray<ContrastWarning>
}

type ThemeColors = Pick<ThemeTokens, ColorScheme>

/**
 * What is hard to read in a theme, first in light and then in dark mode. There
 * is one warning for each text colour: it is one mistake, however many
 * backgrounds it is on.
 */
export function findContrastWarnings(
  colors: ThemeColors,
  start: ThemeColors,
  styleId: string
): ContrastWarnings {
  const low = findLowContrast(colors, styleId)
  const lowAtStart = findLowContrast(start, styleId)
  const own: Array<ContrastWarning> = []
  const fromStart: Array<ContrastWarning> = []

  for (const scheme of ["light", "dark"] as const) {
    const isOwn = ({ causes }: LowContrast) =>
      causes.some((id) => colors[scheme][id] !== start[scheme][id])
    for (const warning of warningsFor(scheme, low[scheme].filter(isOwn))) {
      const { pair } = warning.worst
      const atStart = lowAtStart[scheme].find((result) => result.pair === pair)
      own.push({ ...warning, startRatio: atStart?.ratio })
    }
    const others = low[scheme].filter((result) => !isOwn(result))
    fromStart.push(...warningsFor(scheme, others))
  }
  return { own, fromStart }
}

function warningsFor(
  scheme: ColorScheme,
  results: ReadonlyArray<LowContrast>
): ReadonlyArray<ContrastWarning> {
  const texts = new Set(results.map(({ pair }) => pair.text))
  return [...texts].flatMap((text) => {
    const [worst, ...others] = results
      .filter(({ pair }) => pair.text === text)
      .sort((a, b) => a.ratio - b.ratio)
    return worst ? { scheme, text, worst, others } : []
  })
}
