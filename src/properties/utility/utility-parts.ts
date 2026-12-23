import { cn } from "cn"

// Which class replaces which is the business of `cn`, here as in every installed
// component. So these functions ask it, and there is no list of Tailwind's
// utilities to keep. They take classes without modifiers and without "!". Only
// `isReplacedBy` takes any.

/** The classes that remain when each one replaces what comes before it. */
export function mergeUtilities(
  utilities: ReadonlyArray<string>
): ReadonlySet<string> {
  return new Set(cn(utilities.join(" ")).split(" "))
}

/** Whether the later one sets everything that the first one does. */
export function isReplacedBy(utility: string, later: string): boolean {
  return cn(`${utility} ${later}`) === later
}

export interface UtilityParts {
  /** Such as "rounded-t" for `rounded-t-lg`. */
  readonly root: string
  /** Such as "lg". Empty if there is none, as in `border`. */
  readonly value: string
}

/**
 * Takes a utility apart, if its value is of the same kind as the example. If that
 * is "0", `border-t-2` is "border-t" and "2", and `border-input` gives null.
 */
export function splitUtility(
  utility: string,
  exampleValue: string
): UtilityParts | null {
  // `cn` takes "-px-2" for a padding. Tailwind does not know it.
  if (utility.startsWith("-")) return null

  for (const end of findEnds(utility)) {
    const root = utility.slice(0, end)
    const example = `${root}-${exampleValue}`
    if (isReplacedBy(utility, example) && isReplacedBy(example, utility)) {
      return { root, value: utility.slice(end + 1) }
    }
  }
  return null
}

export function joinUtility({ root, value }: UtilityParts): string {
  return value === "" ? root : `${root}-${value}`
}

/** Where the name before the value can end. */
function findEnds(utility: string): ReadonlyArray<number> {
  const dashes = Array.from(utility.matchAll(/-/g), ({ index }) => index)
  return [...dashes, utility.length]
}
