import type { CssRule } from "./split-rules"

/**
 * One step from a list of rules to another one. `at` is the place in the list as
 * the steps before it have left it.
 */
export type RuleEdit =
  | { readonly type: "insert"; readonly at: number; readonly text: string }
  | { readonly type: "remove"; readonly at: number }
  /** Changes the rules inside a group. */
  | {
      readonly type: "inside"
      readonly at: number
      readonly edits: ReadonlyArray<RuleEdit>
    }

/**
 * The steps that turn the rules that are shown into the wanted ones, in the same
 * order. They leave alone what is in both, as long as it is in the same order
 * there. With Tailwind, it always is.
 */
export function findRuleEdits(
  shown: ReadonlyArray<CssRule>,
  wanted: ReadonlyArray<CssRule>
): ReadonlyArray<RuleEdit> {
  const shownTexts = shown.map(({ text }) => text)
  const edits: Array<RuleEdit> = []
  /** The first of the shown rules that has no place yet. */
  let next = 0

  for (const [at, rule] of wanted.entries()) {
    const same = shownTexts.indexOf(rule.text, next)
    if (same !== -1) {
      for (; next < same; next++) edits.push({ type: "remove", at })
      next++
      continue
    }

    const old = shown.at(next)
    if (
      old?.group &&
      old.group.condition === rule.group?.condition &&
      // It could also be one that is wanted further on.
      !wanted.some(({ text }) => text === old.text)
    ) {
      const inside = findRuleEdits(old.group.rules, rule.group.rules)
      edits.push({ type: "inside", at, edits: inside })
      next++
    } else {
      edits.push({ type: "insert", at, text: rule.text })
    }
  }

  for (; next < shown.length; next++) {
    edits.push({ type: "remove", at: wanted.length })
  }
  return edits
}
