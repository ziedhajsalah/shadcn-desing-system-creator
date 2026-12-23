Installs a design into a real project with shadcn's CLI, the way a user does, and pastes the CSS of the export dialog into one. Run it with `npm run test:install`. It takes one to two minutes and needs the npm registry, but not shadcn's website.

- `project` is the target: a small app as `shadcn init` makes it with the `base-nova` style, plus a page that uses every component. The tests work on a copy in the system's temporary folder. The copy also gets the examples of the preview page (`src/preview/page/samples`), which it shows at `/samples`. `baseColor` in its `components.json` is empty, because the CLI would otherwise download that colour from shadcn's website.
- `test.ts` is Playwright's `test` with a `project` to install into. To compare another design, install it, build and open the result:

  ```ts
  test("…", async ({ project, page, baseURL }) => {
    await project.add(`${baseURL}/r/${payload}`)
    await project.runScript("build")
    await page.goto(await project.serve())
  })
  ```

- `preview-matches-install.spec.ts` checks that the preview shows what gets installed. It compares the computed styles of the examples on both pages, in every state, in light and dark, for each design in `designs.ts`, and for the one in `made-with-controls.ts`, which changes every rule of Button through the adapters that the controls use. Each design is installed once, and all components in `compare/compared-components.ts` are compared on the same two pages. A failure names the component, the element, the CSS property, the example and the state. `src/export/preview-classes.test.tsx` checks without a browser that every component gets the same classes.
- `designs.ts` has those designs, and `edits/` has their rules for each component except Button: other values in every state, rules that set the same property, and classes that meet the component's own. `designs.spec.ts` checks that the designs edit every rule of the compared components, and every state.
- `paste-css.spec.ts` does what the CSS tab of the export dialog tells a person to do, with what its copy buttons give, and compares the result with the preview in the same way. Its design also changes fonts.
- `compare` has the parts of that comparison.

When you update `shadcn` in the main `package.json`, update it here too.

## Compare another component

1. Add a file like `compare/tabs.ts` with its examples, elements and states, and a line in `compare/compared-components.ts`. `fromCatalog` gives the variants, sizes and states that the catalog lists.
2. Add its edits to `edits/`, with a line in `edits/index.ts`.

An element can be a pseudo-element: `[role=tab]::after`. `statesOn` names the elements that the test hovers and focuses. A popup needs an example that holds it open.

A state can come from the test or from the example. The test makes elements look hovered and focused, because only the preview has the CSS for `data-shown-state`. It removes that attribute from the examples it compares. If an example is really disabled, checked, selected or open, use that example and leave the state out of `states`.

The comparison also fails if it cannot say much: when no compared element has a rule of the catalog, when a state of the catalog is not in the examples, or when a design has a class for a state and nothing changes in it. A pseudo-element does not count for the rules, because it has none of its own.
