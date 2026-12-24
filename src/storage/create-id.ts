const LETTERS = "abcdefghijklmnopqrstuvwxyz"

/**
 * An id that nothing else has. Only letters, because the router reads an id such
 * as "12e4" in an address as a number.
 *
 * Not `crypto.randomUUID`, which browsers only have on HTTPS and localhost.
 */
export function createId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, (byte) => LETTERS[byte % LETTERS.length]).join("")
}
