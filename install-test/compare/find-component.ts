import { currentCatalog } from "@/catalog"
import type { CatalogComponent, RuleId } from "@/domain/catalog"

/** A component as the catalog describes it. */
export function findComponent(id: string): CatalogComponent {
  const found = currentCatalog.components.find((one) => one.id === id)
  if (!found) throw new Error(`The catalog has no ${id}.`)
  return found
}

/**
 * A selector for the element of every rule of a component, with the name of the
 * rule. shadcn marks most elements with `data-slot`, and `others` has the rest. A
 * part that is new in the catalog is in here too, so it cannot be forgotten.
 */
export function selectParts(
  { parts }: CatalogComponent,
  others: Readonly<Partial<Record<RuleId, string>>> = {}
): Record<string, string> {
  return Object.fromEntries(
    parts.map(({ ruleId }) => [
      ruleId,
      others[ruleId] ?? `[data-slot="${ruleId.replace("cn-", "")}"]`,
    ])
  )
}
