import { isSelfContained } from "@/domain/css-text"
import { quote } from "@/domain/design-error"
import { ALLOWED_AT_RULES, ALLOWED_FUNCTIONS } from "./allowed-names"

/**
 * A class ends up as text in a TypeScript string, in a JSX attribute and in CSS.
 * What is left out here ends one of those or hides something in it: `"`, `\`,
 * `{`, `}`, `;`, a backtick, and all that is not plain ASCII.
 *
 * `$` and `<` only where they compare, as in `[href$=pdf]` and `(width<=40rem)`.
 * Elsewhere, `${` starts code, and `</style>` ends a style sheet that is part of a
 * page.
 */
const NOT_IN_A_CLASS = /[^\w\-:/.,()[\]%#&>+~*=|^!@'?$<]|\$(?!=)|<(?![=\d_])/u

/**
 * The longest class in shadcn's files has 71 characters. A link can hold 256 KB,
 * and a class of that length would keep the editor busy for minutes.
 */
const MAX_LENGTH = 500

/** For people, where the character itself would be hard to see in a sentence. */
const CHARACTER_NAMES: ReadonlyMap<string, string> = new Map([
  [`"`, "a double quote"],
  ["\\", "a backslash"],
  ["`", "a backtick"],
])

/**
 * Why a class cannot be part of a design, for people. Null if it can.
 *
 * This is what makes a class from a stranger's link safe to write into someone's
 * project. It does not say whether Tailwind knows the class: one that it does not
 * know does nothing.
 */
export function findClassProblem(className: string): string | null {
  if (className.length > MAX_LENGTH) {
    return `${quote(className)} is too long. A class can have ${MAX_LENGTH} characters.`
  }
  const character = NOT_IN_A_CLASS.exec(className)?.[0]
  if (character !== undefined) {
    const advice = character === `"` ? " Use single quotes." : ""
    return `${quote(className)} has ${describe(character)} in it, which a class cannot have.${advice}`
  }
  if (!isSelfContained(className)) {
    return `${quote(className)} is not a complete class. Check its brackets and quotes.`
  }

  const atRule = findNames(className, "@", nameAfter).find(
    (name) => !ALLOWED_AT_RULES.has(name)
  )
  if (atRule !== undefined) {
    return `${quote(className)} uses ${quote(`@${atRule}`)}. A class can only use @media, @supports, @container and @starting-style.`
  }
  const called = findNames(className, "(", functionBefore).find(
    // An at-rule can have its condition right after it: `@media(width>=40rem)`.
    (name) => !ALLOWED_FUNCTIONS.has(name) && !ALLOWED_AT_RULES.has(name)
  )
  if (called !== undefined) {
    return `${quote(className)} uses ${quote(`${called}()`)}. A class can only use functions that cannot load anything, such as calc() and var().`
  }
  return null
}

function describe(character: string): string {
  const isInvisible = /[\p{C}\p{Z}]/u.test(character)
  if (isInvisible) return "an invisible character"
  return CHARACTER_NAMES.get(character) ?? quote(character)
}

/**
 * The names at each place of a character, in lower case. Also those in quotes:
 * Tailwind looks for classes in all of a file, and finds one inside another.
 */
function findNames(
  className: string,
  character: string,
  read: (text: string, place: number) => string | null
): ReadonlyArray<string> {
  const text = className.toLowerCase()
  const names: Array<string> = []
  let place = text.indexOf(character)
  while (place !== -1) {
    const name = read(text, place)
    if (name !== null) names.push(name)
    place = text.indexOf(character, place + 1)
  }
  return names
}

const NAME_CHARACTER = /[a-z\d-]/

/**
 * Null for Tailwind's own modifiers and classes, such as `@md:`, `not-@md:` and
 * `@container`. An at-rule is in square brackets and has nothing before it.
 */
function nameAfter(text: string, place: number): string | null {
  if (place === 0 || ":-".includes(text.charAt(place - 1))) return null
  let end = place + 1
  while (NAME_CHARACTER.test(text.charAt(end))) end++
  return text.slice(place + 1, end)
}

/**
 * What a function can come after without a space: the `100vh-` in
 * `calc(100vh-var(--x))`, the `l-` in `oklch(from_red_calc(l-min(…))_c_h)`, and
 * the dashes of `--spacing(4)`.
 */
const BEFORE_A_FUNCTION = /^(?:(?:\d[a-z\d]*|[a-z]|pi|alpha)?-)+/

/** Null for brackets without a function, as in `px-(--gap)` and `calc(2*(1+3))`. */
function functionBefore(text: string, place: number): string | null {
  let start = place
  while (NAME_CHARACTER.test(text.charAt(start - 1))) start--
  const name = text.slice(start, place).replace(BEFORE_A_FUNCTION, "")
  return name === "" || name.endsWith("-") ? null : name
}
