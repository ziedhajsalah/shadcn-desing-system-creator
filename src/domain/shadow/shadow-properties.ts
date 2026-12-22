import type { Color } from "@/domain/color/color"
import { formatColor } from "@/domain/color/format-color"
import { MAX_LENGTH } from "./shadow"
import type { Shadow, ShadowLayer } from "./shadow"

/** Something about a whole shadow, such as its blur, however many layers it has. */
export interface ShadowProperty<TValue> {
  /** Meaningless for a shadow without layers. */
  readonly read: (shadow: Shadow) => TValue
  /**
   * Changes every layer, so that the shadow keeps its character. `start` is the
   * starting shadow: it says what a value of 0 grows back to.
   */
  readonly write: (shadow: Shadow, value: TValue, start: Shadow) => Shadow
}

/** One number of a layer. */
interface LayerNumber {
  /** As many as `formatShadow` writes. */
  readonly decimals: number
  readonly read: (layer: ShadowLayer) => number
  readonly write: (layer: ShadowLayer, value: number) => ShadowLayer
}

const X: LayerNumber = {
  decimals: 2,
  read: ({ x }) => x,
  write: (layer, x) => ({ ...layer, x }),
}
const Y: LayerNumber = {
  decimals: 2,
  read: ({ y }) => y,
  write: (layer, y) => ({ ...layer, y }),
}
const BLUR: LayerNumber = {
  decimals: 2,
  read: ({ blur }) => blur,
  write: (layer, blur) => ({ ...layer, blur }),
}
const OPACITY: LayerNumber = {
  decimals: 1,
  read: ({ color }) => color.alpha * 100,
  write: (layer, percent) => ({
    ...layer,
    color: { ...layer.color, alpha: percent / 100 },
  }),
}

/** How far down it falls, in pixels. */
export const shadowDistance = proportional(Y, X)

/** How far it falls to the right, in pixels. */
export const shadowSideways = proportional(X, Y)

/** In pixels. */
export const shadowBlur = proportional(BLUR)

/** In percent. */
export const shadowOpacity = proportional(OPACITY)

/**
 * In pixels. The same amount is added to every layer: a spread is an addition to
 * the size of the element, so its proportions mean nothing.
 */
export const shadowSpread: ShadowProperty<number> = {
  read: ([first]) => first?.spread ?? 0,
  write: (shadow, value) => {
    const change = value - shadowSpread.read(shadow)
    const limit = (length: number) =>
      Math.min(MAX_LENGTH, Math.max(-MAX_LENGTH, length))
    return shadow.map((layer) => ({
      ...layer,
      spread: limit(round(layer.spread + change, 2)),
    }))
  },
}

/** One colour for all layers. The opacity is that of the most opaque one. */
export const shadowColor: ShadowProperty<Color> = {
  read: (shadow) => mostOpaque(shadow)?.color ?? BLACK,
  write: (shadow, { alpha, ...channels }, start) =>
    shadowOpacity.write(shadow, alpha * 100, start).map((layer) => ({
      ...layer,
      color: { ...channels, alpha: layer.color.alpha },
    })),
}

/** Whether the layers have the same colour, whatever their opacity. */
export function hasOneColor(shadow: Shadow): boolean {
  const colors = shadow.map((layer) =>
    formatColor({ ...layer.color, alpha: 1 })
  )
  return new Set(colors).size <= 1
}

const BLACK: Color = { lightness: 0, chroma: 0, hue: 0, alpha: 1 }

function mostOpaque(shadow: Shadow): ShadowLayer | undefined {
  const highest = Math.max(...shadow.map((layer) => layer.color.alpha))
  return shadow.find((layer) => layer.color.alpha === highest)
}

/**
 * The value is that of the largest layer, and the others follow in proportion.
 * `similar` is a number that tends to have the same proportions.
 */
function proportional(
  number: LayerNumber,
  similar?: LayerNumber
): ShadowProperty<number> {
  const roundToWritten = (value: number) => round(value, number.decimals)

  /**
   * How large each layer's number is, compared with the largest.
   *
   * Small numbers have lost some of their proportions to rounding, and zeros have
   * lost all. So this first looks if the numbers can come from the starting ones.
   * Those know the proportions better, and with them a slider that goes back to
   * its starting position gives exactly the starting shadow.
   */
  function findShares(shadow: Shadow, start: Shadow): ReadonlyArray<number> {
    const current = shadow.map(number.read)
    const size = largest(current)
    const known = [start.map(number.read)]
    if (similar) known.push(shadow.map(similar.read))

    for (const numbers of known) {
      if (numbers.length !== current.length || largest(numbers) === 0) continue
      const shares = toShares(numbers)
      const isSource = current.every(
        (value, index) =>
          roundToWritten(value) === roundToWritten(size * (shares[index] ?? 0))
      )
      if (isSource) return shares
    }
    return size === 0 ? current.map(() => 1) : toShares(current)
  }

  return {
    read: (shadow) => roundToWritten(largest(shadow.map(number.read))),
    write: (shadow, value, start) => {
      const shares = findShares(shadow, start)
      return shadow.map((layer, index) =>
        number.write(layer, roundToWritten(value * (shares[index] ?? 1)))
      )
    },
  }
}

function toShares(numbers: ReadonlyArray<number>): ReadonlyArray<number> {
  const size = largest(numbers)
  return numbers.map((number) => number / size)
}

/** The number furthest from 0, with its sign. The first one if there are more. */
function largest(numbers: ReadonlyArray<number>): number {
  return numbers.reduce(
    (found, number) => (Math.abs(number) > Math.abs(found) ? number : found),
    0
  )
}

function round(value: number, decimals: number): number {
  return Number(value.toFixed(decimals))
}
