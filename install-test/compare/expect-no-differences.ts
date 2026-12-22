import type { DesignSystem } from "@/domain/design-schema"
import type { Comparison } from "./compare-component"
import type { ComparedComponent } from "./component"
import { describeDifferences } from "./describe-differences"

export function expectNoDifferences(
  comparison: Comparison,
  component: ComparedComponent,
  { name }: DesignSystem
): void {
  if (comparison.differences.length === 0) return
  throw new Error(
    `The preview of the design "${name}" does not match the project. ` +
      describeDifferences(comparison, component)
  )
}
