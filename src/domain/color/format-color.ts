import type { Color } from "./color"

/**
 * The one way this app writes a colour, such as `oklch(1 0 0 / 10%)`.
 *
 * It matches shadcn's own themes, so a colour that someone changes back by hand
 * is the same text again and no longer counts as an edit. The decimals are the
 * fewest that bring every hex colour back as exactly the same hex colour.
 */
export function formatColor({ lightness, chroma, hue, alpha }: Color): string {
  const shownChroma = round(chroma, 5)
  const channels = [
    round(lightness, 5),
    shownChroma,
    // A grey has no hue. Without this, the same grey could have many texts.
    shownChroma === 0 ? 0 : round(hue, 3) % 360,
  ]
  const opacity = round(alpha * 100, 1)
  return `oklch(${channels.join(" ")}${opacity === 100 ? "" : ` / ${opacity}%`})`
}

function round(value: number, decimals: number): number {
  return Number(value.toFixed(decimals))
}
