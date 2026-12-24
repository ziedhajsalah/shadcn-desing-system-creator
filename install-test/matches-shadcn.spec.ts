import { expect } from "@playwright/test"
import { writeFile } from "node:fs/promises"
import { join } from "node:path"
import { currentCatalog } from "@/catalog"
import { resolveDesign } from "@/domain/resolve-design"
import { expectSameLook } from "./compare/expect-same-look"
import { openInstalled, openPreview } from "./compare/open-pages"
import { listThemeVariables, readThemeValues } from "./compare/theme-values"
import { unedited } from "./designs"
import { addShadcnComponents } from "./shadcn-components"
import { test } from "./test"

const { tokens } = resolveDesign(unedited, currentCatalog)
const themeVariables = listThemeVariables(tokens)
// The preview has these in its classes, so there is no variable to read.
const shadows = Object.fromEntries(
  Object.entries(tokens.shared).filter(([name]) => name.startsWith("shadow-"))
)

// The preview is compared with what our own link installs in
// preview-matches-install.spec.ts. So all three look the same.
test("An unedited design looks like shadcn's own components", async ({
  project,
  context,
}) => {
  const install = async () => {
    await addShadcnComponents(project)
    // Tailwind leaves out the variables of its theme that no file names.
    await writeFile(
      join(project.folder, "src/theme-variables.txt"),
      themeVariables.map((name) => `--${name}`).join("\n")
    )
    await project.runScript("build")
    return project.serve()
  }
  const [address, preview] = await Promise.all([
    install(),
    openPreview(await context.newPage(), unedited),
  ])
  const shadcns = await openInstalled(
    await context.newPage(),
    address,
    unedited
  )

  await test.step("compare the theme", async () => {
    for (const scheme of ["light", "dark"] as const) {
      await preview.setColorScheme(scheme)
      await shadcns.setColorScheme(scheme)
      const [ours, theirs] = await Promise.all([
        readThemeValues(preview, themeVariables, shadows),
        readThemeValues(shadcns, themeVariables),
      ])
      // The rest is still compared after a difference.
      expect.soft(ours, `our theme in ${scheme}`).toEqual(theirs)
    }
  })
  await expectSameLook({ design: unedited, preview, installed: shadcns })
})
