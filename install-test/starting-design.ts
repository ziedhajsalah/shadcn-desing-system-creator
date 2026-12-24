import { currentCatalog } from "@/catalog"
import type { RuleId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { startingStyle } from "@/domain/starting-style"

export const unedited = createDesign(currentCatalog, "nova", "Unedited")

/** The class list of a rule in the unedited design, and more classes. */
export function addTo(ruleId: RuleId, ...classes: Array<string>): string {
  const { rules } = startingStyle(unedited, currentCatalog)
  return [rules[ruleId], ...classes].join(" ")
}
