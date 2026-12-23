import type { ClassList } from "./class-list"
import { inDark } from "./property-adapter"
import type { PropertyAdapter, StateCondition } from "./property-adapter"

/**
 * Whether the panel has a row for a property on a part. Most properties are for
 * every part. A rare one is only for a part that has it in one of its states, now or
 * at the start: a value that was removed needs its way back.
 */
export function isOffered(
  { isRare, read }: Pick<PropertyAdapter<unknown>, "isRare" | "read">,
  states: ReadonlyArray<StateCondition>,
  lists: ReadonlyArray<ClassList>
): boolean {
  return (
    !isRare ||
    lists.some((classes) =>
      [...states, ...states.map(inDark)].some(
        (state) => read(classes, state) !== null
      )
    )
  )
}
