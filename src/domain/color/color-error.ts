import { fail } from "@/domain/result"
import type { Result } from "@/domain/result"

/** Why a text is not a colour. */
export interface ColorError {
  /** For people. It can quote the text, so show it as text, never as HTML. */
  readonly message: string
}

export type ReadResult<TValue> = Result<TValue, ColorError>

export function problem(message: string): ReadResult<never> {
  return fail({ message })
}
