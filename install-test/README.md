Installs a design into a real project with shadcn's CLI, the way a user does, and pastes the CSS of the export dialog into one. Run it with `npm run test:install`. It takes about a minute and a half, and needs the npm registry, but not shadcn's website.

- `project` is the target: a small app as `shadcn init` makes it with the `base-nova` style, plus a page that uses every component. The tests work on a copy in the system's temporary folder. The copy also gets the examples of the preview page (`src/preview/page/samples`), which it shows at `/samples`. `baseColor` in its `components.json` is empty, because the CLI would otherwise download that colour from shadcn's website.
- `test.ts` is Playwright's `test` with a `project` to install into. To compare another design, install it, build and open the result:

  ```ts
  test("…", async ({ project, page, baseURL }) => {
    await project.add(`${baseURL}/r/${payload}`)
    await project.runScript("build")
    await page.goto(await project.serve())
  })
  ```

- `preview-matches-install.spec.ts` checks that the preview shows what gets installed. It compares the computed styles of the examples on both pages, in every state, in light and dark, for each design in `designs.ts`, and for the one in `made-with-controls.ts`, which changes every rule of Button through the adapters that the controls use. It compares Button, Select and Dialog. `src/export/preview-classes.test.tsx` checks without a browser that every component gets the same classes.
- `paste-css.spec.ts` does what the CSS tab of the export dialog tells a person to do, with what its copy buttons give, and compares the result with the preview in the same way. Its design also changes fonts.
- `compare` has the parts of that comparison. To compare another component, describe its examples, elements and states as `compare/button.ts` or `compare/select.ts` does, and add it to the list in `compare/expect-same-look.ts`. Both tests then compare it. The comparison puts only the elements that you call `stateful` into the states. Leave out the examples that show a state themselves, such as `button/outline/default/hover`: the installed project does not have the CSS for that. The test fails if it never found an element, if it found another one than the rule's, or if a state changed nothing although the design has classes for it. So give one of the designs a class for each state.

When you update `shadcn` in the main `package.json`, update it here too.
