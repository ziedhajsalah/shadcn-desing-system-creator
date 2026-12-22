import { readColor } from "@/domain/color/read-color"
import { quote } from "@/domain/design-error"
import { toPixels } from "@/domain/pixels"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import { MAX_LAYERS, MAX_LENGTH, NO_SHADOW } from "./shadow"
import type { Shadow, ShadowLayer } from "./shadow"

/** Why a text is not a shadow. */
export interface ShadowError {
  /** For people. It can quote the text, so show it as text, never as HTML. */
  readonly message: string
}

/** Longer than `MAX_LAYERS` layers with every decimal that this app writes. */
const MAX_TEXT_LENGTH = 1000

const EXAMPLE = "0 4px 6px -1px oklch(0 0 0 / 10%)"

// Not inside brackets: rgb(0, 0, 0) has commas and spaces too.
const BETWEEN_LAYERS = /,(?![^()]*\))/
const BETWEEN_WORDS = / (?![^()]*\))/

/**
 * Reads a CSS `box-shadow` that someone typed or pasted, or that came with a
 * link. Accepts a list of layers, each with two to four lengths in px or rem, a
 * colour that `readColor` knows, and `inset` if it is inside. Refuses the rest of
 * CSS, such as `var()` and `calc()`.
 *
 * To store the shadow, write it with `formatShadow`. Never keep the text that was
 * read: that is what makes a shadow from a stranger's link safe.
 */
export function readShadow(text: string): Result<Shadow, ShadowError> {
  if (text.length > MAX_TEXT_LENGTH) {
    return problem("This is too long for a shadow.")
  }
  const input = text.trim().replace(/\s+/g, " ")
  if (input === "") return problem(`Enter a shadow, such as ${EXAMPLE}.`)
  if (input.toLowerCase() === "none" || input === NO_SHADOW) return ok([])

  const parts = input.split(BETWEEN_LAYERS)
  if (parts.length > MAX_LAYERS) {
    return problem(`A shadow can have up to ${MAX_LAYERS} layers.`)
  }
  const layers: Array<ShadowLayer> = []
  for (const part of parts) {
    const layer = readLayer(part.trim())
    if (!layer.ok) return layer
    layers.push(layer.value)
  }
  return ok(layers)
}

function readLayer(text: string): Result<ShadowLayer, ShadowError> {
  const words = text.split(BETWEEN_WORDS)
  const kinds = words.map(kindOf)
  // The colour and "inset" can come first or last, but not between the lengths.
  if (!/^[^L]*L{2,4}[^L]*$/.test(kinds.join(""))) {
    return problem(
      `Write each layer like ${EXAMPLE}, with a comma between layers.`
    )
  }
  const [color, ...otherColors] = words.filter((_, at) => kinds[at] === "C")
  const insets = kinds.filter((kind) => kind === "I")
  if (color === undefined || otherColors.length > 0 || insets.length > 1) {
    return problem(`Give each layer one colour, as in ${EXAMPLE}.`)
  }

  const lengths: Array<number> = []
  for (const word of words.filter((_, at) => kinds[at] === "L")) {
    const length = readLength(word)
    if (!length.ok) return length
    lengths.push(length.value)
  }
  const [x = 0, y = 0, blur = 0, spread = 0] = lengths
  if (blur < 0) return problem("The third length is the blur. It starts at 0.")

  const read = readColor(color)
  if (!read.ok) return read
  const isInset = insets.length > 0
  return ok({ x, y, blur, spread, color: read.value, isInset })
}

/** A length, "inset" or a colour. */
function kindOf(word: string): "L" | "I" | "C" {
  if (word.toLowerCase() === "inset") return "I"
  return /^[-+.\d]/.test(word) ? "L" : "C"
}

function readLength(word: string): Result<number, ShadowError> {
  const pixels = toPixels(word)
  if (pixels === null) {
    return problem(`${quote(word)} is not a length in px or rem.`)
  }
  if (Math.abs(pixels) > MAX_LENGTH) {
    return problem(`${quote(word)} is too much. Stay within ${MAX_LENGTH}px.`)
  }
  return ok(pixels)
}

function problem(message: string): Result<never, ShadowError> {
  return fail({ message })
}
