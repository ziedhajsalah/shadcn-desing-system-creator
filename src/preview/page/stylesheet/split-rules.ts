/** A rule of a stylesheet, as text. */
export interface CssRule {
  readonly text: string
  /** For a rule with other rules inside it, such as `@media`. */
  readonly group: CssGroup | null
}

export interface CssGroup {
  /** What stands before its "{". */
  readonly condition: string
  readonly rules: ReadonlyArray<CssRule>
}

/**
 * The characters at which rules start and end. The other alternatives are texts
 * in which these are something else, so that they are skipped as a whole: a
 * comment, an escaped character in a class name, and a string.
 */
const TOKEN = /\/\*.*?\*\/|\\.|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[{};]/gs

/** Any other rule counts as one piece, whatever is inside it. */
const GROUP = /^@(?:layer|media|supports|container)\b/

/** The rules of a stylesheet, in their order. */
export function splitRules(css: string): ReadonlyArray<CssRule> {
  const topRules: Array<CssRule> = []
  const openGroups: Array<OpenGroup> = []
  /** Where the next rule starts. */
  let start = 0
  /** How many blocks are open that are not groups. */
  let depth = 0

  function add(from: number, end: number, group: CssGroup | null = null) {
    const rules = openGroups.at(-1)?.rules ?? topRules
    rules.push({ text: css.slice(from, end).trim(), group })
    start = end
  }

  for (const { 0: token, index } of css.matchAll(TOKEN)) {
    const end = index + 1
    if (token === "{") {
      const condition = css.slice(start, index).trim()
      if (depth === 0 && GROUP.test(condition)) {
        openGroups.push({ start, condition, rules: [] })
        start = end
      } else {
        depth++
      }
    } else if (token === "}" && depth > 0) {
      depth--
      if (depth === 0) add(start, end)
    } else if (token === "}") {
      const group = openGroups.pop()
      if (group) {
        const { condition, rules } = group
        add(group.start, end, { condition, rules })
      }
    } else if (token === ";" && depth === 0) {
      add(start, end)
    }
  }
  return topRules
}

interface OpenGroup {
  readonly start: number
  readonly condition: string
  readonly rules: Array<CssRule>
}
