import type { Color } from "./color"
import { MAX_CHROMA } from "./color"

/** Random-looking numbers from 0 to 1 that are the same on every run. */
export function createRandom(seed = 1): () => number {
  let state = seed
  return () => {
    state = (state * 48271) % 2147483647
    return state / 2147483647
  }
}

export function randomHex(random: () => number, digits: 6 | 8 = 6): string {
  const code = Math.floor(random() * 16 ** digits)
  return `#${code.toString(16).padStart(digits, "0")}`
}

/** Any colour that oklch can describe, most of them outside sRGB. */
export function randomColor(random: () => number): Color {
  return {
    lightness: random(),
    chroma: random() * MAX_CHROMA,
    hue: random() * 360,
    alpha: random(),
  }
}
