import { editClassList, splitClassList } from "./class-list"
import type { ClassList } from "./class-list"
import { inDark } from "./property-adapter"
import type { StateCondition } from "./property-adapter"
import { PROPERTIES } from "./property-groups"
import { isReplacedBy } from "./utility/utility-parts"

/**
 * The classes that no control shows in any of these states, for the field "Other
 * classes". The field and the controls cannot disagree, because both read them from
 * the one class list.
 */
export function readOtherClasses(
  classes: ClassList,
  states: ReadonlyArray<StateCondition>
): string {
  const shown = findShown(classes, states)
  return splitClassList(classes)
    .filter((_, place) => !shown.has(place))
    .join(" ")
}

/**
 * Puts what someone typed in the place of the other classes. New ones go to the
 * end, so that they win. A class that a control shows only goes if a new one
 * replaces it: `h-11` takes the place of `h-8`.
 *
 * While someone types, start from the same class list each time. Otherwise the
 * "h-1" on the way to "h-11" would already replace the height.
 */
export function writeOtherClasses(
  classes: ClassList,
  states: ReadonlyArray<StateCondition>,
  typed: string
): ClassList {
  const names = splitClassList(classes)
  const shown = findShown(classes, states)
  const kept = new Set<number>()
  const added: Array<string> = []

  let next = 0
  for (const text of splitClassList(typed)) {
    const place = names.findIndex(
      (name, index) => index >= next && !shown.has(index) && name === text
    )
    if (place === -1) added.push(text)
    else {
      kept.add(place)
      next = place + 1
    }
  }

  const going = names.flatMap((name, place) => {
    const stays = shown.has(place)
      ? !added.some((text) => isReplacedBy(name, text))
      : kept.has(place)
    return stays ? [] : [[place, ""] as const]
  })
  return editClassList(classes, {
    changes: new Map(going),
    added: added.join(" "),
  })
}

function findShown(
  classes: ClassList,
  states: ReadonlyArray<StateCondition>
): ReadonlySet<number> {
  const all = [...states, ...states.map(inDark)]
  return new Set(
    PROPERTIES.flatMap(({ findShown: find }) =>
      all.flatMap((state) => find(classes, state))
    )
  )
}
