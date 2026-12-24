/** A class taken apart, such as `dark:hover:h-8`. */
export interface ClassName {
  /** Such as ["dark", "hover"]. */
  readonly modifiers: ReadonlyArray<string>
  /** Such as "h-8", without a "!". */
  readonly utility: string
  /** Where the "!" is. Tailwind 4 writes `h-8!`, and still knows `!h-8`. */
  readonly important: "no" | "before" | "after"
}

export function parseClassName(text: string): ClassName {
  const modifiers = splitAtColons(text)
  const last = modifiers.pop() ?? ""
  if (last.endsWith("!")) {
    return { modifiers, utility: last.slice(0, -1), important: "after" }
  }
  if (last.startsWith("!")) {
    return { modifiers, utility: last.slice(1), important: "before" }
  }
  return { modifiers, utility: last, important: "no" }
}

export function formatClassName(name: ClassName): string {
  const { modifiers, utility, important } = name
  const before = important === "before" ? "!" : ""
  const after = important === "after" ? "!" : ""
  return [...modifiers, `${before}${utility}${after}`].join(":")
}

/** Leaves the colons in brackets and quotes alone, as in `[&_a:hover]:h-8`. */
function splitAtColons(text: string): Array<string> {
  const parts: Array<string> = []
  let start = 0
  let depth = 0
  let openQuote: string | null = null

  for (let index = 0; index < text.length; index++) {
    const char = text.charAt(index)

    if (char === "\\") index++
    else if (openQuote !== null) {
      if (char === openQuote) openQuote = null
    } else if (char === `"` || char === "'") openQuote = char
    else if (char === "(" || char === "[") depth++
    else if (char === ")" || char === "]") depth--
    else if (char === ":" && depth === 0) {
      parts.push(text.slice(start, index))
      start = index + 1
    }
  }
  return [...parts, text.slice(start)]
}
