import { test } from "@playwright/test"
import { catalogOf } from "../../e2e/support/older-version"
import { COLOR_SCHEMES, startComparison } from "./compare-component"
import type { ComparedPages, Comparison } from "./compare-component"
import { listComparedComponents } from "./compared-components"
import type { ComparedComponent } from "./component"
import { describeDifferences } from "./describe-differences"
import { SCREENS, showOnScreen } from "./screens"
import type { Screen } from "./screens"

/**
 * Compares every component on every screen, in light and dark. The error says what
 * is wrong with each of them.
 */
export async function expectSameLook(pages: ComparedPages): Promise<void> {
  const problems: Array<string> = []
  for (const screen of SCREENS) {
    await test.step(`compare on a ${screen.name}`, async () => {
      problems.push(...(await findProblems(screen, pages)))
    })
  }
  if (problems.length === 0) return
  throw new Error(
    `The preview of the design "${pages.design.name}" does not match the ` +
      `project.\n\n${problems.join("\n\n")}`
  )
}

async function findProblems(
  screen: Screen,
  pages: ComparedPages
): Promise<Array<string>> {
  await showOnScreen(screen, pages)
  const components = listComparedComponents(catalogOf(pages.design))
  const comparisons = await Promise.all(
    components.map(async (component) => ({
      component,
      ...(await startComparison(component, pages, screen.states)),
    }))
  )
  for (const scheme of COLOR_SCHEMES) {
    await Promise.all([
      pages.preview.setColorScheme(scheme),
      pages.installed.setColorScheme(scheme),
    ])
    // One at a time: the browser can only force the states of one component.
    for (const { component, compareIn } of comparisons) {
      await test.step(`${component.id} in ${scheme}`, () => compareIn(scheme))
    }
  }
  const problems: Array<string> = []
  for (const { component, finish } of comparisons) {
    problems.push(
      ...describeProblems(await finish(), component).map(
        (problem) => `${component.id} on a ${screen.name}: ${problem}`
      )
    )
  }
  return problems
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
