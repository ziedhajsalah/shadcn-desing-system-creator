import { badge } from "./badge"
import { button } from "./button"
import { card } from "./card"
import { checkbox } from "./checkbox"
import { dialog } from "./dialog"
import { input } from "./input"
import { select } from "./select"
import { tabs } from "./tabs"
import type { RuleEdit } from "./rule-edit"

/**
 * Every rule of every component once, with a property that matters for it. A part
 * that has states comes after those without, because the panel keeps the state that
 * was selected last.
 */
export const RULE_EDITS: Readonly<Record<string, ReadonlyArray<RuleEdit>>> = {
  button,
  input,
  card,
  badge,
  select,
  dialog,
  tabs,
  checkbox,
}
