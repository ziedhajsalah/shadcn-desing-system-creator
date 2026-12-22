import { expect } from "@playwright/test"
import type { DesignSystem } from "@/domain/design-schema"
import { payloadOf } from "../e2e/support/editor"
import { button } from "./compare/button"
import { compareComponent } from "./compare/compare-component"
import type { Comparison, Difference } from "./compare/compare-component"
import type { ComparedComponent } from "./compare/component"
import { describeDifferences } from "./compare/describe-differences"
import { openInstalled, openPreview } from "./compare/open-pages"
import type { SamplePage } from "./compare/sample-page"
import { edited, overlapping, unedited } from "./designs"
import { knownDifferences, withKnownDifferences } from "./known-differences"
import type { KnownDifference } from "./known-differences"
import { test as base } from "./test"

/*
 * What the preview shows has to be what gets installed. So these tests compare
 * every computed CSS property of every sample, in every state, on both pages.
 *
 * Not compared:
 * - Fonts that a design changes, because an install does not bring fonts yet.
 * - CSS variables, because they only matter through the properties that use them.
 * - Pseudo-elements such as ::before, because Button has none.
 * - Icons in buttons with text, because the preview page has no such example.
 */

interface BothPages {
  readonly preview: SamplePage
  readonly installed: SamplePage
}

const test = base.extend<{
  /** Shows a design in the editor, and in a project that it is installed in. */
  openBoth: (design: DesignSystem) => Promise<BothPages>
}>({
  openBoth: async ({ project, context, baseURL }, provide) => {
    await provide(async (design) => {
      const install = async () => {
        await project.add(`${baseURL}/r/${payloadOf(design)}`)
        await project.runScript("build")
        return project.serve()
      }
      const [address, preview] = await Promise.all([
        install(),
        openPreview(await context.newPage(), design),
      ])
      const page = await context.newPage()
      return { preview, installed: await openInstalled(page, address, preview) }
    })
  },
})

for (const design of [unedited, edited, overlapping]) {
  test(`Button looks the same after an install: ${design.name}`, async ({
    openBoth,
  }) => {
    const { preview, installed } = await openBoth(design)

    const comparison = await compareComponent(button, preview, installed)

    expectNoDifferences(comparison, button, design)
  })
}

// Not test.fail: that would also accept a failed install or a new difference.
test("Button differs after an install only where we know it does", async ({
  openBoth,
}) => {
  const { preview, installed } = await openBoth(withKnownDifferences)

  const comparison = await compareComponent(button, preview, installed)
  const { differences } = comparison

  const unknown = differences.filter(
    (difference) => !knownDifferences.some((known) => isOf(difference, known))
  )
  expectNoDifferences(
    { ...comparison, differences: unknown },
    button,
    withKnownDifferences
  )
  const gone = knownDifferences.filter((known) => {
    const found = differences.filter((difference) => isOf(difference, known))
    const samples = new Set(found.map(({ sample }) => sample))
    return !button.samples.filter(known.isIn).every((name) => samples.has(name))
  })
  expect(
    gone.map(({ ruleId, classes }) => `${ruleId}: ${classes}`),
    "These match now. Move them to a design that has to match."
  ).toEqual([])
})

function isOf(difference: Difference, known: KnownDifference): boolean {
  return known.isIn(difference.sample) && known.property === difference.property
}

function expectNoDifferences(
  comparison: Comparison,
  component: ComparedComponent,
  { name }: DesignSystem
): void {
  if (comparison.differences.length === 0) return
  throw new Error(
    `The preview of the design "${name}" does not match its install. ` +
      describeDifferences(comparison, component)
  )
}
