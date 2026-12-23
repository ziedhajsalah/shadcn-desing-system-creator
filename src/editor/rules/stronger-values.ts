import type { CatalogPart, RuleId } from "@/domain/catalog"
import type { ClassList } from "@/properties/class-list"
import type {
  PropertyAdapter,
  StateCondition,
} from "@/properties/property-adapter"

const KINDS = ["variant", "size"] as const
const NAMES = { variant: "Variant", size: "Size" }
const LIST = new Intl.ListFormat("en-GB")

/**
 * Says which variants or sizes do not change with the value of a base, because they
 * set their own. If each of them does, it says so before there is a value: one would
 * never show.
 */
export function describeStrongerValues(
  { read }: Pick<PropertyAdapter<unknown>, "read">,
  classes: ClassList,
  strongerParts: ReadonlyArray<CatalogPart>,
  classesOf: (ruleId: RuleId) => ClassList,
  state: StateCondition
): string | null {
  if (strongerParts.length === 0) return null

  const isSet = read(classes, state) !== null
  const sentences = KINDS.flatMap((kind) => {
    const parts = strongerParts.filter((part) => part.kind === kind)
    const names = parts
      .filter(({ ruleId }) => read(classesOf(ruleId), state) !== null)
      // Its label is "Size lg".
      .map(({ label }) => label.replace(/^\w+ /, ""))
    if (names.length === 0) return []
    if (names.length === parts.length) return [`Each ${kind} sets its own.`]
    if (!isSet) return []
    return names.length === 1
      ? [`${NAMES[kind]} ${names[0]} sets its own.`]
      : [`${NAMES[kind]}s ${LIST.format(names)} set their own.`]
  })
  return sentences.join(" ") || null
}
