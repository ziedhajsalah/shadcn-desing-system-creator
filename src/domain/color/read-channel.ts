import { ok } from "@/domain/result"
import { problem } from "./color-error"
import type { ReadResult } from "./color-error"
import type { Channel } from "./color-formats"

const NUMBER =
  /^([+-]?(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?)(%|deg|grad|rad|turn)?$/

const DEGREES: ReadonlyMap<string, number> = new Map([
  ["", 1],
  ["deg", 1],
  ["grad", 0.9],
  ["rad", 180 / Math.PI],
  ["turn", 360],
])

/** Conversion tools write values such as 1.0000000000000002. */
const TOLERANCE = 1e-6

/** Reads one number of a colour, such as `47%`. An angle comes back in degrees. */
export function readChannel(
  text: string,
  { label, max }: Channel
): ReadResult<number> {
  // CSS has "none" for a channel without a meaning, such as the hue of a grey.
  if (text === "none") return ok(0)

  const [, digits, unit = ""] = NUMBER.exec(text) ?? []
  if (digits === undefined) {
    return problem(`${label} is missing or is not a number.`)
  }
  const number = Number(digits)

  if (max === null) {
    const degrees = number * (DEGREES.get(unit) ?? Number.NaN)
    return Number.isFinite(degrees)
      ? ok(((degrees % 360) + 360) % 360)
      : problem(`${label} is an angle, from 0 to 360.`)
  }

  const value = unit === "%" ? (number / 100) * max : number
  const isInRange = value > -TOLERANCE && value < max + TOLERANCE
  if (!isInRange || (unit !== "%" && unit !== "")) {
    return problem(`${label} goes from 0 to ${max}, or from 0% to 100%.`)
  }
  return ok(Math.min(max, Math.max(0, value)))
}
