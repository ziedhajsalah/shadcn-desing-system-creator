/** The outcome of reading something that may be bad. Returned, never thrown. */
export type Result<TValue, TError> =
  | { readonly ok: true; readonly value: TValue }
  | { readonly ok: false; readonly error: TError }

export function ok<TValue>(value: TValue): Result<TValue, never> {
  return { ok: true, value }
}

export function fail<TError>(error: TError): Result<never, TError> {
  return { ok: false, error }
}
