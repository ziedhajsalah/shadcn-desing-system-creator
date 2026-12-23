Installs a design into a real project with shadcn's CLI, the way a user does, and pastes the CSS of the export dialog into one. Run it with `npm run test:install`. It takes about 50 seconds and needs the npm registry, but not shadcn's website.

- `project` is the target: a small app as `shadcn init` makes it with the `base-nova` style, plus a page that uses every component. The tests work on a copy in the system's temporary folder. The copy also gets the examples of the preview page (`src/preview/page/samples`), which it shows at `/samples`. `baseColor` in its `components.json` is empty, because the CLI would otherwise download that colour from shadcn's website.
- `test.ts` is Playwright's `test` with a `project` to install into. To compare another design, install it, build and open the result:

  ```ts
  test("…", async ({ project, page, baseURL }) => {
    await project.add(`${baseURL}/r/${payload}`)
    await project.runScript("build")
    await page.goto(await project.serve())
  })
  ```

- `preview-matches-install.spec.ts` checks that the preview shows what gets installed. It compares the computed styles of the examples on both pages, in every state, in light and dark, for each design in `designs.ts`. `known-differences.ts` lists the edits that we know look different, and why. The test fails if one of them starts to match, or if anything else differs.
- `paste-css.spec.ts` does what the CSS tab of the export dialog tells a person to do, with what its copy buttons give, and compares the result with the preview in the same way. Its design also changes fonts.
- `compare` has the parts of that comparison. To compare another component, describe its examples, elements and states as `compare/button.ts` does, and compare it on the pages that the test has already opened. The comparison puts only those examples into its states. Leave out the ones that show a state themselves, such as `button/outline/default/hover`: the installed project does not have the CSS for that.

When you update `shadcn` in the main `package.json`, update it here too.
