const CHARACTERS =
  "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 .,:;!?()"

/** Random-looking text that barely compresses, and is the same on every run. */
export function noise(length: number, seed = 0): string {
  let state = seed + 1
  let text = ""
  while (text.length < length) {
    state = (state * 48271) % 2147483647
    text += CHARACTERS.charAt(state % CHARACTERS.length)
  }
  return text
}
