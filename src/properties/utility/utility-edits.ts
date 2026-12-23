import { splitClassList } from "@/properties/class-list"
import type { ClassList, ClassListEdit } from "@/properties/class-list"
import { formatClassName } from "@/properties/class-name"
import type { ClassName } from "@/properties/class-name"
import { isReplacedBy, joinUtility } from "./utility-parts"
import type { PropertyUtilities, Source, Sources } from "./utility-sources"

/**
 * Puts a new class at the end, or before one that it would undo there: `text-sm`
 * has a line height too, and after `leading-6` it would win.
 */
export function addClass(classes: ClassList, added: string): ClassListEdit {
  const names = splitClassList(classes)
  const place = names.findIndex(
    (name) => isReplacedBy(name, added) && !isReplacedBy(added, name)
  )
  return place === -1
    ? { changes: new Map(), added }
    : { changes: new Map([[place, `${added} ${names[place]}`]]) }
}

/** Takes out the property and nothing else: without a height, `size-8` is `w-8`. */
export function removeSources(
  { all, hasRest }: Sources,
  { shared }: PropertyUtilities
): ClassListEdit["changes"] {
  return new Map(
    all.map(({ place, name, parts, sets }) => {
      if (sets !== "more" || hasRest || !shared) return [place, ""]
      const rest = joinUtility({ ...parts, root: shared.rest })
      return [place, formatClassName({ ...name, utility: rest })]
    })
  )
}

/** Gives a new value to each side that has one: `border-t` is now `border-t-2`. */
export function replaceOnSides(
  { all, deciding }: Sources,
  value: string
): ClassListEdit {
  const changes = new Map(all.map(({ place }) => [place, ""]))
  for (const { place, name, parts } of deciding) {
    const utility = joinUtility({ ...parts, value })
    changes.set(place, formatClassName({ ...name, utility }))
  }
  return { changes }
}

/**
 * Puts these utilities in the place of those that set the property. A shared one
 * stays for its rest: `size-8` is now `size-8 h-11`.
 */
export function replaceSources(
  sources: Sources,
  utilities: string
): ClassListEdit {
  const { all, deciding } = sources
  const changes = new Map(removeOwn(sources))
  // A "!" is there to win over something else. That does not change.
  const model = deciding.find(isImportant) ?? deciding.at(-1)
  const text = model ? formatUtilities(utilities, model.name) : ""

  // After a shared one, or `cn` would remove it.
  const last = all.at(-1)
  return last && changes.has(last.place)
    ? { changes: changes.set(last.place, text) }
    : { changes, added: text }
}

/** Leaves only the shared ones, if their rest needs them. */
export function removeOwn(sources: Sources): ClassListEdit["changes"] {
  const staying = findStaying(sources)
  const own = sources.all.filter((source) => !staying.includes(source))
  return new Map(own.map(({ place }) => [place, ""]))
}

/** The shared ones that are still needed when the property has its own. */
export function findStaying({ all, hasRest }: Sources): ReadonlyArray<Source> {
  return hasRest ? [] : all.filter(({ sets }) => sets === "more")
}

/** Gives utilities such as "pr-2 pl-2.5" the modifiers and the "!" of a class. */
export function formatUtilities(
  utilities: string,
  name: Omit<ClassName, "utility">
): string {
  return utilities
    .split(" ")
    .map((utility) => formatClassName({ ...name, utility }))
    .join(" ")
}

function isImportant({ name }: Source): boolean {
  return name.important !== "no"
}
