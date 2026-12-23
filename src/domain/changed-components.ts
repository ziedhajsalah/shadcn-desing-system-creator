import type { Catalog } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { hasRuleEdits } from "@/domain/edit-design"

/** The names of the components that the design changes. */
export function changedComponents(
  design: DesignSystem,
  { components }: Catalog
): Array<string> {
  return components
    .filter(({ parts }) =>
      hasRuleEdits(
        design,
        parts.map(({ ruleId }) => ruleId)
      )
    )
    .map(({ label }) => label)
}
