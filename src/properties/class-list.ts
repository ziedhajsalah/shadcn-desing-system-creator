/** All classes of a rule in one text, such as "h-8 gap-1.5 hover:bg-muted". */
export type ClassList = string

export function splitClassList(classes: ClassList): ReadonlyArray<string> {
  return classes.match(/\S+/g) ?? []
}

export interface ClassListEdit {
  /** The new text of a class, by its place in the list. Empty to remove it. */
  readonly changes: ReadonlyMap<number, string>
  /** Goes to the end. */
  readonly added?: string
}

/** All other classes stay as they are, with the spaces around them. */
export function editClassList(
  classes: ClassList,
  { changes, added = "" }: ClassListEdit
): ClassList {
  let place = -1
  const changed = classes.replace(/(\s*)(\S+)/g, (same, space: string) => {
    place++
    const text = changes.get(place)
    if (text === undefined) return same
    return text === "" ? "" : space + text
  })
  // If the first class is gone, the next one still has a space before it.
  const start = /^\s*/.exec(classes)?.[0] ?? ""
  const result = start + changed.trimStart()

  if (added === "") return result
  return /\S$/.test(result) ? `${result} ${added}` : result + added
}
