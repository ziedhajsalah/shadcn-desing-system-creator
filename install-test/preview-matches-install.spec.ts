import type { DesignSystem } from "@/domain/design-schema"
import { payloadOf } from "../e2e/support/editor"
import type { ComparedPages } from "./compare/compare-component"
import { expectSameLook } from "./compare/expect-same-look"
import { openInstalled, openPreview } from "./compare/open-pages"
import { conflicting, edited, overlapping, unedited } from "./designs"
import { madeWithControls } from "./made-with-controls"
import { test as base } from "./test"

/*
 * What the preview shows has to be what gets installed. So these tests compare
 * every computed CSS property of the samples, in every state, on both pages. Each
 * file in compare/ that describes a component says which samples and elements.
 *
 * Not compared:
 * - Fonts that a design changes, because an install does not bring fonts yet. See
 *   paste-css.spec.ts for those.
 * - CSS variables, because they only matter through the properties that use them.
 * - Pseudo-elements that no component names, such as ::selection. The others, such
 *   as the ::placeholder of Input, are compared like elements.
 * - What the preview page has no example of: icons in badges and in buttons with
 *   text, an image or an action in a card, and a checkbox in a FieldLabel.
 * - Other window widths. Classes such as `md:` only show in a wide window here.
 * - What moves: a popup is compared after it has opened.
 */

const test = base.extend<{
  /** Shows a design in the editor, and in a project that it is installed in. */
  openBoth: (design: DesignSystem) => Promise<ComparedPages>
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
      const installed = await openInstalled(page, address, preview)
      return { design, preview, installed }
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
  test(`The components look the same after an install: ${design.name}`, async ({
    openBoth,
  }) => {
    await expectSameLook(await openBoth(design))
  })
}
