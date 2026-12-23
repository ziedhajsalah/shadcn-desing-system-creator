import type { ClassList } from "@/properties/class-list"
import { splitClassList } from "@/properties/class-list"
import type { AnyProperty } from "@/properties/property-groups"
import { borderWidth } from "@/properties/border-width"
import { horizontalPadding } from "@/properties/horizontal-padding"
import type { StateCondition } from "@/properties/property-adapter"
import { ringWidth } from "@/properties/ring-width"

/** What a rule says that would surprise someone who changes this property. */
interface PropertyNote {
  readonly property: AnyProperty
  readonly text: string
  readonly isTrue: (classes: ClassList, state: StateCondition) => boolean
}

const PROPERTY_NOTES: ReadonlyArray<PropertyNote> = [
  {
    property: horizontalPadding,
    text: "A side with an icon keeps its own padding.",
    isTrue: (classes, state) =>
      isUsualLook(state) &&
      splitClassList(classes).some((name) =>
        /^has-data-\[icon=[^\]]+\]:p[lrse]-/.test(name)
      ),
  },
  {
    property: borderWidth,
    text: "The line around it is a ring. It is in Effects.",
    isTrue: (classes, state) =>
      isUsualLook(state) &&
      borderWidth.read(classes, state) === null &&
      ringWidth.read(classes, state) !== null,
  },
]

export function findNote(
  { id }: AnyProperty,
  classes: ClassList,
  state: StateCondition
): string | null {
  const note = PROPERTY_NOTES.find(
    ({ property, isTrue }) => property.id === id && isTrue(classes, state)
  )
  return note?.text ?? null
}

function isUsualLook({ modifiers }: StateCondition): boolean {
  return modifiers.length === 0
}
