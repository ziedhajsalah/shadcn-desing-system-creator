import { test } from "@playwright/test"
import { compareComponent } from "./compare-component"
import type { ComparedPages, Comparison } from "./compare-component"
import { comparedComponents } from "./compared-components"
import type { ComparedComponent } from "./component"
import { describeDifferences } from "./describe-differences"

/** Compares every component. The error says what is wrong with each of them. */
export async function expectSameLook(pages: ComparedPages): Promise<void> {
  const problems: Array<string> = []
  for (const component of comparedComponents) {
    await test.step(`compare ${component.id}`, async () => {
      const comparison = await compareComponent(component, pages)
      problems.push(...describeProblems(comparison, component))
    })
  }
  if (problems.length === 0) return
  throw new Error(
    `The preview of the design "${pages.design.name}" does not match the ` +
      `project.\n\n${problems.join("\n\n")}`
  )
}

function describeProblems(
  comparison: Comparison,
  component: ComparedComponent
): Array<string> {
  const { differences, missing } = comparison
  return [
    ...(differences.length > 0
      ? [`${component.id}: ${describeDifferences(comparison, component)}`]
      : []),
    ...(missing.length > 0
      ? [`${component.id}: the preview never showed ${missing.join(", ")}.`]
      : []),
  ]
}
