import type { Catalog } from "@/domain/catalog"
import { badge } from "./badge"
import { button } from "./button"
import { card } from "./card"
import { checkbox } from "./checkbox"
import type { ComparedComponent } from "./component"
import { dialog } from "./dialog"
import { input } from "./input"
import { select } from "./select"
import { tabs } from "./tabs"

/** To compare another component, add its file and a line here. */
export function listComparedComponents(
  catalog: Catalog
): ReadonlyArray<ComparedComponent> {
  return [
    button(catalog),
    input(catalog),
    card,
    badge(catalog),
    select,
    dialog,
    tabs(catalog),
    checkbox,
  ]
}
