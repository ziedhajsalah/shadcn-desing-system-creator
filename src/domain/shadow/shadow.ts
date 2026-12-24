import type { Color } from "@/domain/color/color"

/** One of the shadows that CSS can put on top of each other. Lengths in pixels. */
export interface ShadowLayer {
  /** To the right, or to the left if below 0. */
  readonly x: number
  /** Down, or up if below 0. */
  readonly y: number
  /** From 0, which gives a hard edge. */
  readonly blur: number
  /** How much larger than the element it is, or smaller if below 0. */
  readonly spread: number
  readonly color: Color
  /** Inside the element, not around it. */
  readonly isInset: boolean
}

/** The top layer first. No layers means no shadow. */
export type Shadow = ReadonlyArray<ShadowLayer>

/** Shadows that look very soft are made of 5 to 8. */
export const MAX_LAYERS = 10

/** In pixels, for every length. Tailwind's largest shadow goes up to 50. */
export const MAX_LENGTH = 200

/**
 * How Tailwind itself writes "no shadow". Not `none`: Tailwind puts the value in
 * a list with the focus ring, and `none` in a list makes all of it invalid.
 */
export const NO_SHADOW = "0 0 #0000"
