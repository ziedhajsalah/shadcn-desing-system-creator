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

/** Rejected input can be huge or hold line breaks. Keep messages to one line. */
export function quote(text: string): string {
  const isLong = text.length > MAX_QUOTED_LENGTH
  return JSON.stringify(isLong ? `${text.slice(0, MAX_QUOTED_LENGTH)}…` : text)
}
