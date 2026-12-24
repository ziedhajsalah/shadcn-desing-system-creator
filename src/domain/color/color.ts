/**
 * A colour in the channels of CSS's `oklch()`, the format of shadcn's own
 * themes. The picker edits these same channels, so opening it or dragging one
 * slider never moves another.
 */
export interface Color {
  /** From 0 (black) to 1 (white). */
  readonly lightness: number
  /** From 0 (grey) to `MAX_CHROMA`. */
  readonly chroma: number
  /** In degrees, from 0 to 360. Has no effect on a grey. */
  readonly hue: number
  /** From 0 (invisible) to 1 (solid). */
  readonly alpha: number
}

/** What CSS calls 100%. sRGB ends at 0.32 and P3, the widest usual screen, at 0.37. */
export const MAX_CHROMA = 0.4
