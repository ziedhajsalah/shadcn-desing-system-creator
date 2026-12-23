import type { Catalog, RuleId } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { startingStyle } from "@/domain/starting-style"
import type { ClassList } from "@/properties/class-list"

/** The classes that a rule has in this design. */
export function classesOf(
  design: DesignSystem,
  catalog: Catalog,
  ruleId: RuleId
): ClassList {
  return design.rules[ruleId] ?? startingClassesOf(design, catalog, ruleId)
}

/** The classes that it has in the starting style. */
export function startingClassesOf(
  design: DesignSystem,
  catalog: Catalog,
  ruleId: RuleId
): ClassList {
  return startingStyle(design, catalog).rules[ruleId] ?? ""
}
