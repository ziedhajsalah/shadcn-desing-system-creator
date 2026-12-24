import { test as base } from "@playwright/test"
import type { DesignSystem } from "@/domain/design-schema"
import { payloadOf } from "../e2e/support/editor"
import type { ComparedPages } from "./compare/compare-component"
import { openInstalled, openPreview } from "./compare/open-pages"
import { createTargetProject } from "./target-project"
import type { TargetProject } from "./target-project"

interface TestFixtures {
  /** Shows a design in the editor, and in a project that it is installed in. */
  readonly openBoth: (design: DesignSystem) => Promise<ComparedPages>
}

interface WorkerFixtures {
  readonly project: TargetProject
}

/**
 * Playwright's `test` with a project to install designs into. The tests in a
 * worker share it, because installing its packages takes seconds. A later
 * install replaces every file and variable of an earlier one, except the fonts
 * that its design does not change: `project.resetCss` takes those away.
 */
export const test = base.extend<TestFixtures, WorkerFixtures>({
  project: [
    // Playwright reads the first parameter to see which fixtures this needs.
    // eslint-disable-next-line no-empty-pattern
    async ({}, use) => {
      const project = await createTargetProject()
      await use(project)
      await project.remove()
    },
    { scope: "worker", timeout: 120_000 },
  ],
  openBoth: async ({ project, context, baseURL }, provide) => {
    await provide(async (design) => {
      const install = async () => {
        // Without the fonts of the design before it.
        await project.resetCss()
        await project.add(`${baseURL}/r/${payloadOf(design)}`)
        await project.runScript("build")
        return project.serve()
      }
      const [address, preview] = await Promise.all([
        install(),
        openPreview(await context.newPage(), design),
      ])
      const page = await context.newPage()
      const installed = await openInstalled(page, address, design)
      return { design, preview, installed }
    })
  },
})
