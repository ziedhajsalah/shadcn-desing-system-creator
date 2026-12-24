import type { RuleId } from "@/domain/catalog"
import type { ClassList } from "@/properties/class-list"
import { splitClassList } from "@/properties/class-list"
import type { AnyProperty } from "@/properties/property-groups"
import { borderWidth } from "@/properties/border-width"
import { CARD_RULE_ID, isCardSpacing } from "@/properties/card-spacing"
import { isSameValue } from "@/properties/change-property"
import { fontSize } from "@/properties/font-size"
import { gap } from "@/properties/gap"
import { height } from "@/properties/height"
import { horizontalPadding } from "@/properties/horizontal-padding"
import type { StateCondition } from "@/properties/property-adapter"
import { radius } from "@/properties/radius"
import { ringWidth } from "@/properties/ring-width"
import { listConditions } from "@/properties/utility/state-modifiers"
import { verticalPadding } from "@/properties/vertical-padding"

/** What someone changes: one property of a rule, in one state. */
interface NotedRow {
  readonly property: AnyProperty
  readonly ruleId: RuleId
  readonly state: StateCondition
  readonly classesOf: (ruleId: RuleId) => ClassList
}

/** What a rule says that would surprise someone who changes one of these. */
export interface PropertyNote {
  readonly properties: ReadonlyArray<AnyProperty>
  readonly text: string
  readonly isTrue: (row: NotedRow & { readonly classes: ClassList }) => boolean
  /** Where the note is about, if that is another part. */
  readonly goTo?: { readonly label: string; readonly ruleId: RuleId }
}

/** In the order of the panel. */
const MAYBE_CARD_SPACING = [horizontalPadding, verticalPadding, gap]

const PROPERTY_NOTES: ReadonlyArray<PropertyNote> = [
  {
    properties: [height],
    text: "The width follows, so it stays square.",
    isTrue: ({ classes, state }) => height.changesRest(classes, state),
  },
  {
    properties: MAYBE_CARD_SPACING,
    text: "Follows the spacing of the card.",
    // Once, below the last one: a footer has it on all sides.
    isTrue: ({ property, ruleId, classes, state }) =>
      ruleId !== CARD_RULE_ID &&
      property.id ===
        MAYBE_CARD_SPACING.filter((one) =>
          isCardSpacing(readShown(one, classes, state))
        ).at(-1)?.id,
    goTo: { label: "Go to Spacing", ruleId: CARD_RULE_ID },
  },
  {
    properties: [horizontalPadding],
    text: "A side with an icon keeps its own padding.",
    isTrue: ({ classes, state }) =>
      isUsualLook(state) &&
      hasClass(classes, /^has-data-\[icon=[^\]]+\]:p[lrse]-/),
  },
  {
    properties: [verticalPadding],
    text: "None above a picture or below a footer.",
    isTrue: ({ ruleId, classes }) =>
      ruleId === CARD_RULE_ID && hasClass(classes, /^has-.+:p[tb]-0$/),
  },
  {
    properties: [radius],
    text: "The header and the footer keep their own corners.",
    isTrue: ({ ruleId, classes, state, classesOf }) => {
      const [card, ...others] = [
        classes,
        classesOf("cn-card-header"),
        classesOf("cn-card-footer"),
      ].map((list) => readShown(radius, list, state))
      return (
        ruleId === CARD_RULE_ID &&
        others.every((own) => own !== null && !isSameValue(own, card))
      )
    },
  },
  {
    properties: [fontSize],
    text: "Screens under 768 px keep their own size. So does a narrow preview.",
    isTrue: ({ classes, state }) =>
      isUsualLook(state) && hasClass(classes, /^md:text-/),
  },
  {
    properties: [borderWidth],
    text: "The line around it is a ring. It is in Effects.",
    isTrue: ({ classes, state }) =>
      isUsualLook(state) &&
      borderWidth.read(classes, state) === null &&
      ringWidth.read(classes, state) !== null,
  },
]

export function findNote(row: NotedRow): PropertyNote | null {
  const classes = row.classesOf(row.ruleId)
  return (
    PROPERTY_NOTES.find(
      ({ properties, isTrue }) =>
        properties.some(({ id }) => id === row.property.id) &&
        isTrue({ ...row, classes })
    ) ?? null
  )
}

/** The value in this state, or the one that the part has without it. */
function readShown(
  { read }: AnyProperty,
  classes: ClassList,
  state: StateCondition
): unknown {
  return (
    listConditions(state)
      .map((condition) => read(classes, condition))
      .find((value) => value !== null) ?? null
  )
}

function isUsualLook({ modifiers }: StateCondition): boolean {
  return modifiers.length === 0
}

function hasClass(classes: ClassList, pattern: RegExp): boolean {
  return splitClassList(classes).some((name) => pattern.test(name))
}
