import { MAX_CHROMA } from "@/domain/color/color"
import type { Color } from "@/domain/color/color"
import { fitsSrgb, toHex } from "@/domain/color/srgb"

/** Shows through a translucent colour. */
const CHECKERBOARD =
  "repeating-conic-gradient(#ccc 0 25%, #fff 0 50%) 0 0 / 8px 8px"

/** Enough for a smooth curve at the width of the picker. */
const STEPS = 24

/** Half the width of a slider's thumb, which stops at the edge of its track. */
const THUMB_RADIUS = "6px"

/** The colour, with its right half as see-through as it really is. */
export function swatchBackground(color: Color): string {
  const solid = toHex({ ...color, alpha: 1 })
  return `linear-gradient(to right, ${solid} 50%, ${toHex(color)} 50%), ${CHECKERBOARD}`
}

/** The part of a track that an sRGB screen cannot show stays empty. */
export function lightnessTrack(color: Color): string {
  return track((position) => ({ ...color, lightness: position }))
}

export function chromaTrack(color: Color): string {
  return track((position) => ({ ...color, chroma: position * MAX_CHROMA }))
}

/**
 * The same for every colour: the hues of a dark or greyish colour would be hard
 * to tell apart. This lightness and chroma fit sRGB at every hue.
 */
export const HUE_TRACK = track((position) => ({
  lightness: 0.74,
  chroma: 0.12,
  hue: position * 360,
  alpha: 1,
}))

export function alphaTrack(color: Color): string {
  const solid = toHex({ ...color, alpha: 1 })
  return `linear-gradient(to right, ${solid}00 ${THUMB_RADIUS}, ${solid} calc(100% - ${THUMB_RADIUS})), ${CHECKERBOARD}`
}

function track(colorAt: (position: number) => Color): string {
  const stops = Array.from({ length: STEPS + 1 }, (_, step) => {
    const position = step / STEPS
    const color = { ...colorAt(position), alpha: 1 }
    const shown = fitsSrgb(color) ? toHex(color) : "transparent"
    return `${shown} calc(${THUMB_RADIUS} + (100% - 2 * ${THUMB_RADIUS}) * ${position})`
  })
  return `linear-gradient(to right, ${stops.join(", ")})`
}
