import { isSameValue } from "@/properties/change-property"
import type { ClassList } from "@/properties/class-list"
import { inDark } from "@/properties/property-adapter"
import type { StateCondition } from "@/properties/property-adapter"
import { PROPERTIES } from "@/properties/property-groups"

/** Whether a control shows something else in this state than at the start. */
export function isStateChanged(
  classes: ClassList,
  start: ClassList,
  state: StateCondition
): boolean {
  if (classes === start) return false
  return PROPERTIES.some(({ read }) =>
    [state, inDark(state)].some(
      (condition) =>
        !isSameValue(read(classes, condition), read(start, condition))
    )
  )
}
