import { splitClassList } from "@/properties/class-list"
import type { ClassList } from "@/properties/class-list"
import { parseClassName } from "@/properties/class-name"
import type { ClassName } from "@/properties/class-name"
import { remember } from "./remember"
import {
  isReplacedBy,
  joinUtility,
  mergeUtilities,
  splitUtility,
} from "./utility-parts"
import type { UtilityParts } from "./utility-parts"

/** Which utilities set a property. */
export interface PropertyUtilities {
  /** The one that sets the property and nothing else, such as "px" or "--gap". */
  readonly utility: string
  /**
   * Any value of the right kind, which the utilities for single sides have too. It
   * tells `border-2` from `border-input`.
   */
  readonly exampleValue: string
  /** One that also sets something else, such as "p". */
  readonly shared?: {
    readonly utility: string
    /** What sets just the rest, such as "py". */
    readonly rest: string
    /**
     * Whether the rest changes with the property, because no control has it. So
     * what is square stays square: a new height for `size-8` is `size-11`.
     */
    readonly isRestTied: boolean
  }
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
  /**
   * What the rest of a shared utility needs, such as the width of `size-8`. It can
   * have a class of its own, change with the property, or need the shared class.
   */
  readonly rest: "own" | "tied" | "shared"
}

const readClasses = remember((classes: ClassList) =>
  splitClassList(classes).map((text, place) => {
    const name = parseClassName(text)
    return { place, name, modifiers: sorted(name.modifiers) }
  })
)

/** Null if there are none. */
export function findSources(
  classes: ClassList,
  modifiers: ReadonlyArray<string>,
  utilities: PropertyUtilities
): Sources | null {
  const { shared, exampleValue } = utilities
  const wanted = sorted(modifiers)
  const found = readClasses(classes)
    .filter((read) => read.modifiers === wanted)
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
  const hasRest = effective.some(({ parts }) => parts.root === shared?.rest)
  const isTied = !hasOwn && shared?.isRestTied
  return {
    all,
    deciding: deciding.filter(({ sets }) => sets !== "more" || !hasOwn),
    rest: hasRest ? "own" : isTied ? "tied" : "shared",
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
function sorted(modifiers: ReadonlyArray<string>): string {
  return [...modifiers].sort().join(":")
}
