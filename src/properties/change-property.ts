import { splitClassList } from "./class-list"
import type { ClassList } from "./class-list"
import type {
  CustomValue,
  PropertyAdapter,
  StateCondition,
} from "./property-adapter"

type Property<TValue> = Pick<PropertyAdapter<TValue>, "read" | "write">

/**
 * Like `write`, for an editor that knows the starting style. The value that the
 * property has there brings back the same classes at the same places. So a rule
 * whose last change is taken back is the starting one again, letter by letter, and
 * no longer counts as changed.
 */
export function changeProperty<TValue>(
  property: Property<TValue>,
  classes: ClassList,
  start: ClassList,
  state: StateCondition,
  value: TValue | CustomValue | null
): ClassList {
  const { read, write } = property
  const startValue = read(start, state)
  if (!isSameValue(value, startValue)) return write(classes, state, value)

  const restored = restore(property, classes, start, state)
  // The classes around it can be different ones by now, and win over it.
  return isSameValue(read(restored, state), startValue)
    ? restored
    : write(classes, state, value)
}

export function isSameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

/** Takes the property out of both lists, to see which classes it had at the start. */
function restore<TValue>(
  { read, write }: Property<TValue>,
  classes: ClassList,
  start: ClassList,
  state: StateCondition
): ClassList {
  const startNames = splitClassList(start)
  const startWithout = splitClassList(write(start, state, null))
  const missing = subtract(startNames, startWithout)
  // Without its `px`, `p-4` is `py-4`. That goes when `p-4` comes back.
  const standIns = subtract(startWithout, startNames)

  // The value alone can undo a change: with the old height, `size-8 h-9` is
  // `size-8` again, and leaves no `w-8` behind.
  const written = write(classes, state, read(start, state))
  const names = subtract(splitClassList(write(written, state, null)), standIns)
  startNames.forEach((name, place) => {
    if (!missing.includes(name)) return
    const before = startNames
      .slice(0, place)
      .reverse()
      .find((candidate) => names.includes(candidate))
    const at = before === undefined ? 0 : names.lastIndexOf(before) + 1
    names.splice(at, 0, name)
  })
  return names.join(" ")
}

/** What is left when each of the others takes one away. */
function subtract(
  names: ReadonlyArray<string>,
  others: ReadonlyArray<string>
): Array<string> {
  const left = [...names]
  for (const other of others) {
    const place = left.indexOf(other)
    if (place !== -1) left.splice(place, 1)
  }
  return left
}
