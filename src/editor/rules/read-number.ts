import type { NumberRange } from "@/domain/number-range"
import { toPixels } from "@/domain/pixels"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"

/** Null for an empty field, which removes the value. */
export type TypedNumber = Result<number | null, { readonly message: string }>

/** Reads what people type for a size: "44", "44px" or "1.5rem". */
export function readPixels(text: string, range: NumberRange): TypedNumber {
  return readTyped(text, range, "44 or 1.5rem", (typed) =>
    toPixels(/[a-z]$/i.test(typed) ? typed : `${typed}px`)
  )
}

/** Reads "50" and "50%". */
export function readPercent(text: string, range: NumberRange): TypedNumber {
  return readTyped(text, range, "50 or 50%", (typed) => {
    const amount = /^([+-]?(?:\d+\.?\d*|\.\d+))%?$/.exec(typed)?.[1]
    return amount === undefined ? null : Number(amount)
  })
}

/** Reads percent of the font size too, and "0.05em", which is how CSS writes it. */
export function readLetterSpacing(
  text: string,
  range: NumberRange
): TypedNumber {
  return readTyped(text, range, "5 or 0.05em", (typed) => {
    const [, amount, unit] =
      /^([+-]?(?:\d+\.?\d*|\.\d+))(%|em)?$/i.exec(typed) ?? []
    if (amount === undefined) return null
    return Number(amount) * (unit?.toLowerCase() === "em" ? 100 : 1)
  })
}

function readTyped(
  text: string,
  { min, max }: NumberRange,
  examples: string,
  read: (text: string) => number | null
): TypedNumber {
  // "44 px" is fine, but "4 4" is not 44.
  const typed = text.trim().replace(/\s+(?=\D+$)/, "")
  if (typed === "") return ok(null)

  const value = read(typed)
  if (value === null) {
    return fail({ message: `Use a number, such as ${examples}.` })
  }
  if (value < min || value > max) {
    return fail({ message: `Use a number from ${min} to ${max}.` })
  }
  return ok(Math.round(value * 100) / 100)
}
