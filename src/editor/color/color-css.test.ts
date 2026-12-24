import { expect, it } from "vitest"
import { HUE_TRACK, chromaTrack, lightnessTrack } from "./color-css"

const green = { lightness: 0.7, chroma: 0.1, hue: 150, alpha: 0.5 }

/** The color of each step, such as "#97a199" or "transparent". */
function stops(track: string): ReadonlyArray<string> {
  return track.match(/#[\da-f]+|transparent/g) ?? []
}

it("leaves out the part of a track that sRGB cannot show", () => {
  // At this lightness and hue, sRGB ends a bit above half of the chroma.
  const chroma = stops(chromaTrack(green))
  expect(chroma[0]).toBe("#9e9e9e")
  expect(chroma[12]).toMatch(/^#/)
  expect(new Set(chroma.slice(16))).toEqual(new Set(["transparent"]))

  const tooVivid = stops(lightnessTrack({ ...green, chroma: 0.4 }))
  expect(new Set(tooVivid)).toEqual(new Set(["transparent"]))
})

it("shows every hue", () => {
  expect(stops(HUE_TRACK)).not.toContain("transparent")
})

it("shows a translucent colour as solid", () => {
  const solid = lightnessTrack({ ...green, alpha: 1 })
  expect(lightnessTrack(green)).toBe(solid)
})
