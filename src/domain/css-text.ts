/**
 * Whether a piece of CSS ends where it seems to end. Text such as "h-8;}" or
 * "[(" does not: it would close the block it is written in, or swallow what
 * comes after it.
 */
export function isSelfContained(text: string): boolean {
  const expected: Array<string> = []
  let openQuote: string | null = null

  for (let index = 0; index < text.length; index++) {
    const char = text.charAt(index)
    const pair = text.slice(index, index + 2)

    if (char === "\\") index++
    else if (openQuote !== null) {
      if (char === openQuote) openQuote = null
    } else if (char === `"` || char === "'") openQuote = char
    else if (char === "(") expected.push(")")
    else if (char === "[") expected.push("]")
    else if (char === ")" || char === "]") {
      if (expected.pop() !== char) return false
    } else if ("{};".includes(char) || pair === "/*" || pair === "*/") {
      return false
    }
  }
  return openQuote === null && expected.length === 0
}
