import type { Catalog, SharedTokenId } from "@/domain/catalog"
import { formatColor } from "@/domain/color/format-color"
import { readColor } from "@/domain/color/read-color"
import { SAME_AS_BODY, readFontChoice } from "@/domain/font-choice"
import { toPixels, toRem } from "@/domain/pixels"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import { formatForTheme } from "@/domain/shadow/format-shadow"
import { readShadow } from "@/domain/shadow/read-shadow"

/**
 * Reads the value of a theme variable from outside the app, and writes it the way
 * this app does. Or says, for people, what a value has to be.
 *
 * Nothing of the text itself is kept, so no value can carry anything else into
 * the CSS of a project. `start` is the value of the starting style, which comes
 * from our own files.
 */
export type ReadToken = (
  text: string,
  start: string,
  catalog: Catalog
) => Result<string, string>

/** In pixels. The editor offers less, and shows a larger value as it is. */
const MAX_LENGTH = 100
/** Longer than a length with every decimal that this app writes. */
const MAX_LENGTH_TEXT = 32

export const readColorToken: ReadToken = (text) => {
  const color = readColor(text)
  return color.ok ? ok(formatColor(color.value)) : fail(color.error.message)
}

const readLength: ReadToken = (text, start) => {
  const pixels = text.length > MAX_LENGTH_TEXT ? null : toPixels(text)
  if (pixels === null || pixels < 0 || pixels > MAX_LENGTH) {
    return fail(
      `Use a length in rem or px, from 0 to ${MAX_LENGTH}px, such as ${start}.`
    )
  }
  return ok(toRem(pixels))
}

const readShadowToken: ReadToken = (text, start) => {
  const shadow = readShadow(text)
  return shadow.ok
    ? ok(formatForTheme(shadow.value, start))
    : fail(shadow.error.message)
}

/** The catalog's own values, which are the only ones that come with a package. */
const readFont: ReadToken = (text, _start, { fonts }) =>
  readFontChoice(text, fonts).kind === "catalog"
    ? ok(text)
    : fail("Use one of the fonts that the editor offers.")

const readHeadingFont: ReadToken = (text, start, catalog) =>
  text === SAME_AS_BODY ? ok(text) : readFont(text, start, catalog)

const SHARED_TOKENS: Readonly<Record<SharedTokenId, ReadToken>> = {
  radius: readLength,
  spacing: readLength,
  "font-heading": readHeadingFont,
  "font-sans": readFont,
  "font-mono": readFont,
  "shadow-sm": readShadowToken,
  "shadow-md": readShadowToken,
  "shadow-lg": readShadowToken,
  "shadow-xl": readShadowToken,
}

export function readSharedToken(id: SharedTokenId): ReadToken {
  return SHARED_TOKENS[id]
}
