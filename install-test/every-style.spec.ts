import { expect } from "@playwright/test"
import { rm, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { currentCatalog } from "@/catalog"
import type { CatalogStyle } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { ComparedPages } from "./compare/compare-component"
import { expectSameLook } from "./compare/expect-same-look"
import { openInstalled, openPreview } from "./compare/open-pages"
import { listThemeVariables, readThemeValues } from "./compare/theme-values"
import { madeWithControls } from "./made-with-controls"
import { addShadcnComponents } from "./shadcn-components"
import type { TargetProject } from "./target-project"
import { test } from "./test"

/*
 * For every style of the catalog, in a new project of that style:
 *
 * 1. The preview of an unedited design looks like shadcn's own components.
 * 2. The preview of an unedited design looks like what our link installs. So all
 *    three look the same.
 * 3. The same is true after every rule and the theme were edited.
 *
 * See preview-matches-install.spec.ts for what is compared, and for designs with
 * more unusual edits. Those say nothing new about another style.
 */

for (const style of currentCatalog.styles) {
  test.describe(style.label, () => {
    // In one worker, so that the project gets the packages of the style once.
    test.describe.configure({ mode: "default" })
    test.beforeAll(({ project }) => project.startAs(style.id))
    // For the other tests in this worker.
    test.afterAll(({ project }) => project.startAs("nova"))

    const unedited = createDesign(currentCatalog, style.id, "Unedited")

    test("An unedited design looks like shadcn's own components", async ({
      project,
      context,
    }) => {
      const [address, preview] = await Promise.all([
        installShadcns(project, style),
        openPreview(await context.newPage(), unedited),
      ])
      const page = await context.newPage()
      const installed = await openInstalled(page, address, unedited)
      const pages = { design: unedited, preview, installed }

      await test.step("compare the theme", () => expectSameTheme(pages, style))
      await expectSameLook(pages)
    })

    for (const design of [unedited, madeWithControls(style.id)]) {
      test(`The components look the same after an install: ${design.name}`, async ({
        openBoth,
      }) => {
        await expectSameLook(await openBoth(design))
      })
    }
  })
}

/** Gives the address of the project with shadcn's own components. */
async function installShadcns(
  project: TargetProject,
  { id, tokens }: CatalogStyle
): Promise<string> {
  await addShadcnComponents(project, id)
  // Tailwind leaves out the variables of its theme that no file names.
  const file = join(project.folder, "src/theme-variables.txt")
  const names = listThemeVariables(tokens).map((name) => `--${name}`)
  await writeFile(file, names.join("\n"))
  await project.runScript("build")
  await rm(file)
  return project.serve()
}

async function expectSameTheme(
  { preview, installed }: ComparedPages,
  { tokens, projectTextFont }: CatalogStyle
): Promise<void> {
  const names = listThemeVariables(tokens)
  // The preview has these in its classes, so there is no variable to read.
  const shadows = Object.fromEntries(
    Object.entries(tokens.shared).filter(([name]) => name.startsWith("shadow-"))
  )
  for (const scheme of ["light", "dark"] as const) {
    await preview.setColorScheme(scheme)
    await installed.setColorScheme(scheme)
    const [ours, shadcns] = await Promise.all([
      readThemeValues(preview, names, shadows),
      readThemeValues(installed, names, {
        "font-sans": `var(--${projectTextFont})`,
      }),
    ])
    // The rest is still compared after a difference.
    expect.soft(ours, `our theme in ${scheme}`).toEqual(shadcns)
  }
}
