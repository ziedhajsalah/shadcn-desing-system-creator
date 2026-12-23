import { test as base } from "@playwright/test"
import { createTargetProject } from "./target-project"
import type { TargetProject } from "./target-project"

/**
 * Playwright's `test` with a project to install designs into. The tests in a
 * worker share it, because installing its packages takes seconds. A later
 * install replaces every file and variable of an earlier one, except the fonts
 * that its design does not change: `project.resetCss` takes those away.
 */
export const test = base.extend<object, { project: TargetProject }>({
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
})
