import type { DesignSystem } from "@/domain/design-schema"
import { payloadOf } from "../e2e/support/editor"
import type { BothPages } from "./compare/compare-component"
import { expectSameLook } from "./compare/expect-same-look"
import { openInstalled, openPreview } from "./compare/open-pages"
import { conflicting, edited, overlapping, unedited } from "./designs"
import { madeWithControls } from "./made-with-controls"
import { test as base } from "./test"

/*
 * What the preview shows has to be what gets installed. So these tests compare
 * every computed CSS property of every sample, in every state, on both pages.
 *
 * Not compared:
 * - Fonts that a design changes, because an install does not bring fonts yet. See
 *   paste-css.spec.ts for those.
 * - CSS variables, because they only matter through the properties that use them.
 * - Pseudo-elements such as ::before, because these components have none.
 * - What moves: a popup is compared after it has opened.
 * - Icons in buttons with text, because the preview page has no such example.
 * - Components without a description in the "compare" folder. `src/export/preview-classes.test.tsx` checks that all of them
 *   have the same classes on both pages.
 */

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

for (const design of [
  unedited,
  edited,
  overlapping,
  conflicting,
  madeWithControls,
]) {
  test(`Looks the same after an install: ${design.name}`, async ({
    openBoth,
  }) => {
    await expectSameLook(design, await openBoth(design))
  })
}
