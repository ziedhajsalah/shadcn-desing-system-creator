const CHARACTERS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"
/** Longer classes compress a little less, but there is a limit for each. */
const CLASS_LENGTH = 100

/** Random-looking classes that barely compress, and are the same on every run. */
export function noise(length: number, seed = 0): string {
  let state = seed + 1
  let text = ""
  while (text.length < length) {
    state = (state * 48271) % 2147483647
    // A space at the end would not come back.
    const isBetween =
      text.length % CLASS_LENGTH === CLASS_LENGTH - 1 &&
      text.length < length - 1
    text += isBetween ? " " : CHARACTERS.charAt(state % CHARACTERS.length)
  }
  return text
}
