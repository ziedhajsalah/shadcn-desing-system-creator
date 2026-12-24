export type DesignErrorCode =
  | "invalid-shape"
  | "unsupported-schema-version"
  | "unknown-field"
  | "unknown-variable"
  | "unknown-rule"
  | "unknown-style"
  | "unknown-catalog-version"
  /** The name, a theme variable or a class that is not safe or not possible. */
  | "invalid-value"
  | "damaged-link"
  /** A file with something else in it, such as the zip around the design. */
  | "wrong-file"
  | "too-large"

/** Why a design cannot be used. */
export interface DesignError {
  /** For code that reacts to the reason. */
  readonly code: DesignErrorCode
  /**
   * For people. It can quote text from the rejected input, so show it as text
   * and never as HTML.
   */
  readonly message: string
}

const MAX_QUOTED_LENGTH = 60

/** Such as a sign that shows the rest of a message backwards. */
const INVISIBLE = /[\p{C}\p{Zl}\p{Zp}]/gu

/**
 * Rejected input can be huge, or hold line breaks and signs that change how the
 * text around them looks, also in the terminal of someone who installs a design.
 * This keeps messages to one line that shows what is there.
 */
export function quote(text: string): string {
  const isLong = text.length > MAX_QUOTED_LENGTH
  const start = isLong ? `${text.slice(0, MAX_QUOTED_LENGTH)}…` : text
  return JSON.stringify(start).replace(
    INVISIBLE,
    (sign) => `\\u{${sign.codePointAt(0)?.toString(16)}}`
  )
}
