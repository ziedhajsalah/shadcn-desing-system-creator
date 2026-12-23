import { splitClassList } from "@/properties/class-list"
import type { ClassList } from "@/properties/class-list"
import { parseClassName } from "@/properties/class-name"
import type { ClassName } from "@/properties/class-name"
import {
  isReplacedBy,
  joinUtility,
  mergeUtilities,
  splitUtility,
} from "./utility-parts"
import type { UtilityParts } from "./utility-parts"

/** Which utilities set a property. */
export interface PropertyUtilities {
  /** The one that sets the property and nothing else, such as "px". */
  readonly utility: string
  /**
   * Any value of the right kind, which the utilities for single sides have too. It
   * tells `border-2` from `border-input`.
   */
  readonly exampleValue: string
  /** One that also sets something else, such as "p", and what sets just that. */
  readonly shared?: { readonly utility: string; readonly rest: string }
}

/** A class that sets the property. */
export interface Source {
  /** In the class list. */
  readonly place: number
  readonly name: ClassName
  readonly parts: UtilityParts
  /** For the horizontal padding: `px-2`, `pr-2` or `p-2`. */
  readonly sets: "all" | "one side" | "more"
}

/** The classes that set a property, all with the same modifiers. */
export interface Sources {
  readonly all: ReadonlyArray<Source>
  /** Those that have an effect. At least one. */
  readonly deciding: ReadonlyArray<Source>
  /** Whether the rest of the shared utility has a class of its own. */
  readonly hasRest: boolean
}

/** Null if there are none. */
export function findSources(
  classes: ClassList,
  modifiers: ReadonlyArray<string>,
  utilities: PropertyUtilities
): Sources | null {
  const { shared, exampleValue } = utilities
  const found = splitClassList(classes)
    .map((text, place) => ({ place, name: parseClassName(text) }))
    .filter(({ name }) => areSame(name.modifiers, modifiers))
    .flatMap(({ place, name }) => {
      const parts = splitUtility(name.utility, exampleValue)
      return parts ? [{ place, name, parts }] : []
    })
  const all = found.flatMap((utility) => {
    const sets = whatItSets(utility.parts, utilities)
    return sets ? [{ ...utility, sets }] : []
  })

  const remaining = mergeUtilities(
    [...found]
      .sort((a, b) => rank(a.name) - rank(b.name))
      .map(({ name }) => name.utility)
  )
  const effective = found.filter(({ name }) => remaining.has(name.utility))
  const deciding = all.filter(({ name }) => remaining.has(name.utility))
  if (deciding.length === 0) return null

  const hasOwn = deciding.some(({ sets }) => sets === "all")
  return {
    all,
    deciding: deciding.filter(({ sets }) => sets !== "more" || !hasOwn),
    hasRest: effective.some(({ parts }) => parts.root === shared?.rest),
  }
}

function whatItSets(
  parts: UtilityParts,
  { utility, exampleValue, shared }: PropertyUtilities
): Source["sets"] | null {
  if (parts.root === utility) return "all"
  if (parts.root === shared?.utility) return "more"
  const example = joinUtility({ root: utility, value: exampleValue })
  return isReplacedBy(joinUtility(parts), example) ? "one side" : null
}

/** A class with "!" wins, as if it came after all others. */
function rank({ important }: ClassName): number {
  return important === "no" ? 0 : 1
}

/** `hover:dark:` means the same as `dark:hover:`. */
function areSame(a: ReadonlyArray<string>, b: ReadonlyArray<string>): boolean {
  return [...a].sort().join(":") === [...b].sort().join(":")
}
