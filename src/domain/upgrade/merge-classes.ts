import { twMerge } from "cn"

export interface ClassLists {
  /** The rule in the version that the person started with. */
  readonly start: string
  /** What the person made of it. */
  readonly own: string
  /** The rule in the new version. */
  readonly next: string
}

/**
 * The rule of the new version, with what the person did to the old one done to it.
 *
 * - A class that they added is there, and wins over what shadcn now has.
 * - A class that they removed is not, and neither is one that shadcn now has in its
 *   place: someone who removed `h-8` wants no height, so also no `h-9`.
 * - Everything else is as in the new version.
 */
export function mergeClasses({ start, own, next }: ClassLists): string {
  const startNames = split(start)
  const ownNames = split(own)
  const removed = startNames.filter((name) => !ownNames.includes(name))
  const added = ownNames.filter((name) => !startNames.includes(name))

  const isNew = (name: string) =>
    !startNames.includes(name) && !ownNames.includes(name)
  const isKept = (name: string) =>
    isNew(name)
      ? ![...removed, ...added].some((other) => replaces(other, name))
      : !removed.includes(name)

  const names = split(next).filter(isKept)
  for (const name of added) {
    if (names.includes(name)) continue
    // Behind the classes that it was behind before, and behind new ones that would
    // win over it, such as `p-3` over `px-4`. The last class wins.
    const earlier = ownNames.slice(0, ownNames.indexOf(name))
    const place = names.reduce(
      (last, candidate, index) =>
        earlier.includes(candidate) ||
        (isNew(candidate) && replaces(candidate, name))
          ? index + 1
          : last,
      0
    )
    names.splice(place, 0, name)
  }
  return names.join(" ")
}

function split(classes: string): ReadonlyArray<string> {
  return [...new Set(classes.match(/\S+/g) ?? [])]
}

/** Whether the first class sets all that the second one sets, in the same state. */
function replaces(name: string, other: string): boolean {
  return twMerge(`${other} ${name}`) === name
}
