import { expect } from "@playwright/test"
import { mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { payloadOf } from "../e2e/support/editor"
import { copyFrom, downloadZip, openExport } from "../e2e/support/export"
import { expectSameLook } from "./compare/expect-same-look"
import { openInstalled, openPreview } from "./compare/open-pages"
import { themed, unedited } from "./designs"
import { readFolder } from "./read-folder"
import { test } from "./test"

// The other tests in this worker use the same project, and what was pasted would
// win over the theme that they install.
test.afterEach(({ project }) => project.resetCss())

test("The zip gives a new project the design of the preview", async ({
  project,
  context,
  baseURL,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  const page = await context.newPage()
  const [preview, installed] = await Promise.all([
    openPreview(page, themed),
    // Without the theme, because the CLI also installs the packages of its fonts.
    // Here, only the command in the dialog brings them.
    installWithCli(
      `${baseURL}/r/${payloadOf({ ...themed, tokens: unedited.tokens })}`
    ),
  ])

  // What the dialog tells a person to do, step by step.
  const dialog = await openExport(page, "Zip")
  const { files } = await downloadZip(dialog)
  await project.runCopied(await copyFrom(dialog, "Copy command"))
  const components = Object.entries(files).filter(([path]) =>
    path.startsWith("components/ui/")
  )
  for (const [path, text] of components) {
    const file = join(project.folder, "src", path)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, text)
  }
  const css = await readFile(project.cssFile, "utf8")
  await writeFile(
    project.cssFile,
    `${files["fonts.css"]}${css}${files["theme.css"]}`
  )
  await page.keyboard.press("Escape")
  await expect(dialog).toBeHidden()

  expect(await readFolder(join(project.folder, "src/components/ui"))).toEqual(
    installed
  )
  await project.runScript("typecheck")
  await project.runScript("build")
  const address = await project.serve()
  const copied = await openInstalled(await context.newPage(), address, themed)

  await expectSameLook({ design: themed, preview, installed: copied })

  /** Gives the component files that `shadcn add` writes, and removes them again. */
  async function installWithCli(link: string) {
    const folder = join(project.folder, "src/components/ui")
    const settings = join(project.folder, "components.json")
    const before = await readFile(settings, "utf8")
    // As in a Next.js project. Without it, the CLI removes "use client".
    await writeFile(settings, before.replace(`"rsc": false`, `"rsc": true`))
    await project.add(link)
    const written = await readFolder(folder)
    await writeFile(settings, before)
    await rm(folder, { recursive: true })
    await project.resetCss()
    return written
  }
})
