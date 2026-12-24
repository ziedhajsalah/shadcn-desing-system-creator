import type { DesignSystem } from "@/domain/design-schema"
import { badge } from "./badge"
import { card } from "./card"
import { checkbox } from "./checkbox"
import type { ComponentEdits } from "./component-edits"
import { dialog } from "./dialog"
import { input } from "./input"
import { select } from "./select"
import { tabs } from "./tabs"

/** To edit another component in the designs, add its file and a line here. */
const COMPONENTS: ReadonlyArray<ComponentEdits> = [
  input,
  card,
  badge,
  select,
  dialog,
  tabs,
  checkbox,
]

/** The rules of every component in one of the edited designs. */
export function editsFor(design: keyof ComponentEdits): DesignSystem["rules"] {
  return Object.assign({}, ...COMPONENTS.map((edits) => edits[design]))
}
