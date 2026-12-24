import { quote } from "@/domain/design-error"
import { ok } from "@/domain/result"
import type { Color } from "./color"
import { problem } from "./color-error"
import type { ReadResult } from "./color-error"
import { ALPHA, COLOR_FORMATS, HSL, OKLCH } from "./color-formats"
import type { ColorFormat } from "./color-formats"
import { readChannel } from "./read-channel"
import { fromSrgb } from "./srgb"

/** Longer than a colour with every decimal that a computer writes. */
const MAX_LENGTH = 128

/** Shorter hex codes need their #: "222" can be the start of "222 47% 11%". */
const BARE_HEX = /^(?:[\da-f]{6}|[\da-f]{8})$/
const HEX_DIGITS = /^(?:[\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/
const NAME = /^[a-z]+/
const FUNCTION_BODY = /^[a-z]+\(([^()]*)\)$/

/**
 * Reads a colour that someone typed or pasted, or that came with a link.
 *
 * Accepts hex codes, `oklch()`, `rgb()` and `hsl()`, and three forms without a
 * name: `1e40af`, `0.7 0.1 200` (oklch) and `222 47% 11%` (hsl, as in older
 * shadcn themes).
 *
 * To store the colour, write it with `formatColor`. Never keep the text that was
 * read: that is what makes a colour from a stranger's link safe.
 */
export function readColor(text: string): ReadResult<Color> {
  if (text.length > MAX_LENGTH) return problem("This is too long for a colour.")

  // Copying a line of CSS often takes the semicolon with it.
  const input = text.toLowerCase().trim().replace(/;$/, "").trimEnd()
  if (input === "") {
    return problem("Enter a colour, such as #1e40af or oklch(0.42 0.18 266).")
  }
  if (input.startsWith("#")) return readHex(input.slice(1))
  if (BARE_HEX.test(input)) return readHex(input)

  const format = COLOR_FORMATS.get(NAME.exec(input)?.[0] ?? "")
  // Without its closing bracket, or with var() inside, this finds no values.
  const body = FUNCTION_BODY.exec(input)?.[1] ?? ""
  if (format) return readValues(format, splitValues(body))
  return readWithoutName(input) ?? unreadable(text)
}

function readHex(digits: string): ReadResult<Color> {
  if (!HEX_DIGITS.test(digits)) {
    return problem(
      "A hex colour has 3, 4, 6 or 8 digits, from 0 to 9 and from a to f."
    )
  }
  const pairs = digits.match(digits.length < 6 ? /./g : /../g) ?? []
  const [red = 0, green = 0, blue = 0, alpha = 1] = pairs.map(
    (pair) => Number.parseInt(pair.padStart(2, pair), 16) / 255
  )
  return ok(fromSrgb({ red, green, blue }, alpha))
}

/** Undefined if the text does not look like the inside of a colour function. */
function readWithoutName(input: string): ReadResult<Color> | undefined {
  const parts = splitValues(input)
  const [first, second, third, ...rest] = parts.values
  if (!first || !second || !third || rest.length > 0) return undefined
  if (![first, second, third].every((value) => /^[-+.\d]/.test(value))) {
    return undefined
  }

  // Only hsl has a % after the last two values and not after the first.
  const percentages = parts.values.map((value) => value.endsWith("%")).join()
  if (percentages === "false,true,true") return readValues(HSL, parts)

  const color = readValues(OKLCH, parts)
  return color.ok
    ? color
    : problem(
        `${color.error.message} Numbers without a name are read as oklch. For another format, add its name, such as rgb(30 64 175).`
      )
}

interface Values {
  readonly values: ReadonlyArray<string>
  readonly alpha: string | undefined
}

/** Splits both `1 2 3 / 4` and the older `1, 2, 3, 4`. */
function splitValues(body: string): Values {
  if (body.includes(",")) {
    const values = body.split(",").map((value) => value.trim())
    const [alpha] = values.splice(3, 1)
    return { values, alpha }
  }
  const [channels = "", alpha, ...rest] = body.split("/")
  const values = channels.trim().split(/\s+/)
  return { values: [...values, ...rest], alpha: alpha?.trim() }
}

function readValues(
  { channels, example, toColor }: ColorFormat,
  { values, alpha: alphaText = "1" }: Values
): ReadResult<Color> {
  const [firstText, secondText, thirdText, ...rest] = values
  if (!firstText || !secondText || !thirdText || rest.length > 0) {
    return problem(`Write it like ${example}. The opacity is optional.`)
  }
  const first = readChannel(firstText, channels[0])
  if (!first.ok) return first
  const second = readChannel(secondText, channels[1])
  if (!second.ok) return second
  const third = readChannel(thirdText, channels[2])
  if (!third.ok) return third
  const alpha = readChannel(alphaText, ALPHA)
  if (!alpha.ok) return alpha
  return ok(toColor(first.value, second.value, third.value, alpha.value))
}

function unreadable(text: string): ReadResult<never> {
  return problem(
    `${quote(text.trim())} is not a colour this app can read. Use a hex code, oklch(), rgb() or hsl().`
  )
}
