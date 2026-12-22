import { twMerge } from "cn"
import type { RuleId } from "../../src/domain/catalog.ts"
import { classifyClass, isRuleName, splitClasses } from "./class-names.ts"
import { applyEdits, findClassSlots } from "./typescript-source.ts"
import type { ClassSlot, TextEdit } from "./typescript-source.ts"

export interface LiftedComponent {
  /** The component's source with only layout classes beside its cn-* names. */
  readonly source: string
  /**
   * The component's rules, in source order. Later ones must win where two style
   * the same element, as an option does over the base in `cva()`.
   */
  readonly rules: ReadonlyMap<RuleId, string>
  readonly moved: ReadonlyArray<string>
}

/** Names shadcn leaves as hooks. They have no rule and need none. */
const NAMES_WITHOUT_RULE: ReadonlySet<string> = new Set([
  "cn-card-action",
  "cn-select-item-indicator-icon",
])

/**
 * Moves the looks written directly in a component into its rules, where the
 * editor can change them. In the source they would silently cancel an edit.
 */
export function liftLooks(
  fileName: string,
  source: string,
  styleRules: ReadonlyMap<RuleId, string>
): LiftedComponent {
  const rules = new Map<RuleId, string>()
  const moved: Array<string> = []
  const edits: Array<TextEdit> = []

  for (const slot of findClassSlots(fileName, source)) {
    const { ruleIds, looks } = sortClasses(fileName, slot)

    for (const id of ruleIds) {
      if (rules.has(id)) {
        throw new Error(`${fileName}: ${id} is used in two places`)
      }
      const classes = styleRules.get(id)
      if (classes !== undefined) rules.set(id, classes)
      else if (looks.length === 0 && !NAMES_WITHOUT_RULE.has(id)) {
        throw new Error(`${fileName}: the style has no rule for ${id}`)
      }
    }

    if (looks.length === 0) continue
    const [target, ...others] = ruleIds
    if (!target || others.length > 0) {
      throw new Error(
        `${fileName}: expected one rule to move "${looks.join(" ")}" to, ` +
          `found ${ruleIds.length}`
      )
    }
    // shadcn merges a rule with the classes beside it in this same order, so
    // whichever class used to win still does.
    rules.set(target, twMerge(rules.get(target), looks))
    moved.push(...looks)
    edits.push(...removeLooks(slot))
  }

  return { source: applyEdits(source, edits), rules, moved }
}

function sortClasses(fileName: string, slot: ClassSlot) {
  const ruleIds: Array<RuleId> = []
  const looks: Array<string> = []
  for (const name of slot.flatMap(({ text }) => splitClasses(text))) {
    const kind = classifyClass(name)
    if (kind === "look") looks.push(name)
    else if (kind === "rule" && isRuleName(name)) ruleIds.push(name)
    else if (kind === "unknown") {
      throw new Error(
        `${fileName}: cannot tell if "${name}" is a look or layout. ` +
          `Add it to one of the lists in scripts/catalog/class-names.ts`
      )
    }
  }
  return { ruleIds, looks }
}

function removeLooks(slot: ClassSlot): Array<TextEdit> {
  return slot.map(({ start, end, nextStart, text }) => {
    const kept = splitClasses(text).filter(
      (name) => classifyClass(name) !== "look"
    )
    return kept.length > 0
      ? { start, end, text: JSON.stringify(kept.join(" ")) }
      : { start, end: nextStart, text: "" }
  })
}
