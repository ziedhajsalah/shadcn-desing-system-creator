import { expect } from "@playwright/test"
import { readFile, writeFile } from "node:fs/promises"
import { payloadOf } from "../e2e/support/editor"
import { copyFrom, openExport } from "../e2e/support/export"
import { button } from "./compare/button"
import { compareComponent } from "./compare/compare-component"
import { expectNoDifferences } from "./compare/expect-no-differences"
import { openInstalled, openPreview } from "./compare/open-pages"
import { themed, unedited } from "./designs"
import { test } from "./test"

// The other tests in this worker use the same project, and what was pasted would
// win over the theme that they install.
test.afterEach(({ project }) => project.resetCss())

test("The pasted CSS gives a new project the theme of the preview", async ({
  project,
  context,
  baseURL,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  const page = await context.newPage()
  const [preview] = await Promise.all([
    openPreview(page, themed),
    // Only for the components. The theme has to come from the CSS.
    project
      .add(`${baseURL}/r/${payloadOf({ ...themed, tokens: unedited.tokens })}`)
      .then(project.resetCss),
  ])

  // What the dialog tells a person to do, step by step.
  const dialog = await openExport(page, "CSS")
  const command = await copyFrom(dialog, "Copy command")
  expect(command).toMatch(/^npm install( @fontsource-variable\/[a-z-]+){2}$/)
  await project.runCopied(command)
  const imports = await copyFrom(dialog, "Copy imports")
  const theme = await copyFrom(dialog, "Copy CSS")
  const css = await readFile(project.cssFile, "utf8")
  await writeFile(project.cssFile, imports + css + theme)
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()

  await project.runScript("build")
  const address = await project.serve()
  const pasted = await openInstalled(await context.newPage(), address, preview)
  const comparison = await compareComponent(button, preview, pasted)

  expectNoDifferences(comparison, button, themed)
})
