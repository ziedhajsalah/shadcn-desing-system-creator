import { isSameValue } from "@/properties/change-property"
import type { ClassList } from "@/properties/class-list"
import { readInherited } from "@/properties/inherited-value"
import type {
  ElementClasses,
  InheritedValue,
} from "@/properties/inherited-value"
import type {
  CustomValue,
  PropertyAdapter,
  StateCondition,
} from "@/properties/property-adapter"

/** What a row of the panel says. */
export interface PropertyReading<TValue> {
  /** Null if the rule has no value in this state. */
  readonly value: TValue | CustomValue | null
  /** What the part looks like without a value, if that is certain. */
  readonly inherited: InheritedValue<TValue> | null
  /** Whether the value differs from the one in the starting style. */
  readonly isChanged: boolean
}

export function readProperty<TValue>(
  property: Pick<PropertyAdapter<TValue>, "read">,
  classes: ElementClasses,
  start: ClassList,
  state: StateCondition
): PropertyReading<TValue> {
  const value = property.read(classes.own, state)
  return {
    value,
    inherited: value === null ? readInherited(property, classes, state) : null,
    isChanged: !isSameValue(value, property.read(start, state)),
  }
}
