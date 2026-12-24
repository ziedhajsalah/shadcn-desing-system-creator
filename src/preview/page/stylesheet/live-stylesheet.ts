import { findRuleEdits } from "./find-rule-edits"
import type { RuleEdit } from "./find-rule-edits"
import { splitRules } from "./split-rules"
import type { CssRule } from "./split-rules"

/** A stylesheet that is replaced often, by one that is almost the same. */
export interface LiveStylesheet {
  setCss: (css: string) => void
  remove: () => void
}

/**
 * Changes only the rules that differ, so that the browser styles only the
 * elements that they apply to. With a new text it would style the whole page
 * again, which takes longer than everything else that an edit does.
 */
export function createLiveStylesheet(page: Document): LiveStylesheet {
  const style = page.head.appendChild(page.createElement("style"))
  let shown: ReadonlyArray<CssRule> = []

  return {
    setCss(css) {
      const wanted = splitRules(css)
      if (!changeRules(style.sheet, shown, wanted)) style.textContent = css
      shown = wanted
    },
    remove() {
      style.remove()
    },
  }
}

type RuleList = Pick<CSSGroupingRule, "cssRules" | "insertRule" | "deleteRule">

/**
 * False if the browser does not have exactly the wanted rules now. Then the whole
 * text has to go there.
 */
function changeRules(
  sheet: CSSStyleSheet | null,
  shown: ReadonlyArray<CssRule>,
  wanted: ReadonlyArray<CssRule>
): boolean {
  try {
    makeEdits(sheet, findRuleEdits(shown, wanted))
    return hasRules(sheet, wanted)
  } catch {
    // The browser refused a rule, or there is none at one of the places.
    return false
  }
}

function makeEdits(list: RuleList | null, edits: ReadonlyArray<RuleEdit>) {
  if (!list) throw new Error("There is no list of rules here.")
  for (const edit of edits) {
    switch (edit.type) {
      case "insert":
        list.insertRule(edit.text, edit.at)
        break
      case "remove":
        list.deleteRule(edit.at)
        break
      case "inside":
        makeEdits(findGroup(list, edit.at), edit.edits)
        break
    }
  }
}

/**
 * Whether the browser has a rule for each of these. In a whole text, it leaves out
 * a rule with a selector that it does not know. Then each edit that follows is made
 * in the wrong place, and there is one rule less than there should be.
 */
function hasRules(
  list: RuleList | null,
  rules: ReadonlyArray<CssRule>
): boolean {
  return (
    list?.cssRules.length === rules.length &&
    rules.every(
      ({ group }, at) => !group || hasRules(findGroup(list, at), group.rules)
    )
  )
}

function findGroup(list: RuleList, at: number): CSSGroupingRule | null {
  const rule = list.cssRules[at]
  return rule instanceof CSSGroupingRule ? rule : null
}
