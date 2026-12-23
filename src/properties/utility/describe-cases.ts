import { describe, expect, it } from "vitest"
import type {
  CustomValue,
  PropertyAdapter,
  StateCondition,
} from "@/properties/property-adapter"

const DEFAULT: StateCondition = { modifiers: [], optional: [], isDark: false }

/** A class list, the value in it, and the list with a new value and without one. */
type Case<TValue> = readonly [
  classes: string,
  value: TValue | CustomValue | null,
  changed: string,
  removed: string,
]

export function describeCases<TValue>(
  property: PropertyAdapter<TValue>,
  newValue: TValue,
  cases: ReadonlyArray<Case<TValue>>
) {
  describe(`${property.label} in several classes`, () => {
    it.each(cases)("%j", (classes, value, changed, removed) => {
      expect(property.read(classes, DEFAULT)).toEqual(value)
      expect(property.write(classes, DEFAULT, newValue)).toBe(changed)
      expect(property.write(classes, DEFAULT, null)).toBe(removed)
    })
  })
}
