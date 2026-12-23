import { test } from "@playwright/test"
import type { DesignSystem } from "@/domain/design-schema"
import { button } from "./button"
import { compareComponent } from "./compare-component"
import type { BothPages } from "./compare-component"
import type { ComparedComponent } from "./component"
import { describeDifferences } from "./describe-differences"
import { dialog } from "./dialog"
import { select } from "./select"

/** Every component that the tests compare. */
const COMPONENTS: ReadonlyArray<ComparedComponent> = [button, select, dialog]

/** Throws if a component does not look the same on both pages, and says where. */
export async function expectSameLook(
  design: DesignSystem,
  pages: BothPages
): Promise<void> {
  const problems: Array<string> = []
  for (const component of COMPONENTS) {
    const comparison = await test.step(`Compare ${component.name}`, () =>
      compareComponent(component, design, pages))
    if (comparison.differences.length === 0) continue
    problems.push(
      `${component.name}: ${describeDifferences(comparison, component)}`
    )
  }
  if (problems.length === 0) return
  throw new Error(
    `The preview of the design "${design.name}" does not match the project.\n\n` +
      problems.join("\n\n")
  )
}
