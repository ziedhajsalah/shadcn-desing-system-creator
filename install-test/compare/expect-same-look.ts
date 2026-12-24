import { test } from "@playwright/test"
import { catalogOf } from "../../e2e/support/older-version"
import { compareComponent } from "./compare-component"
import type { ComparedPages, Comparison } from "./compare-component"
import { listComparedComponents } from "./compared-components"
import type { ComparedComponent } from "./component"
import { describeDifferences } from "./describe-differences"
import { SCREENS, showOnScreen } from "./screens"

/**
 * Compares every component on every screen. The error says what is wrong with each
 * of them.
 */
export async function expectSameLook(pages: ComparedPages): Promise<void> {
  const components = listComparedComponents(catalogOf(pages.design))
  const problems: Array<string> = []
  for (const screen of SCREENS) {
    await showOnScreen(screen, pages)
    for (const component of components) {
      const what = `${component.id} on a ${screen.name}`
      await test.step(`compare ${what}`, async () => {
        const comparison = await compareComponent(
          component,
          pages,
          screen.states
        )
        problems.push(
          ...describeProblems(comparison, component).map(
            (problem) => `${what}: ${problem}`
          )
        )
      })
    }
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
      ? [describeDifferences(comparison, component)]
      : []),
    ...(missing.length > 0
      ? [`The preview never showed ${missing.join(", ")}.`]
      : []),
  ]
}
