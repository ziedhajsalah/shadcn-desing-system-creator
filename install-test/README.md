Installs a design into a real project with shadcn's CLI, the way a user does, and pastes the CSS and copies the zip of the export dialog into one. Run it with `npm run test:install`. It takes about seven minutes and needs the npm registry, but not shadcn's website.

- `project` is the target: a small app as `shadcn init` makes it with the `base-nova` style, plus a page that uses every component. The tests work on a copy in the system's temporary folder. The copy also gets the examples of the preview page (`src/preview/page/samples`) and their icons, which it shows at `/samples`. `baseColor` in its `components.json` is empty, because the CLI would otherwise download that colour from shadcn's website.
- `new-projects` has the CSS file that `shadcn init` writes for each style, unchanged. Nova's is the one in `project`.
- `project.startAs("lyra")` makes it a new project of another style: its CSS file, the style and icon library in its `components.json`, and the packages of its fonts and icons, without those of the style before. A test that does this gives the project back with `project.startAs("nova")`, because the tests in a worker share it.
- `project.chooseIcons("hugeicons")` only changes the icon library, for the CLI and in the examples. It does not install the packages: the command of the Zip tab does that.
- `test.ts` is Playwright's `test` with a `project` to install into. To compare another design, install it, build and open the result:

  ```ts
  test("…", async ({ project, page, baseURL }) => {
    await project.add(`${baseURL}/r/${payload}`)
    await project.runScript("build")
    await page.goto(await project.serve())
  })
  ```

- `every-style.spec.ts` does three comparisons for each style of the catalog, in a new project of that style:
  - The preview of an unedited design with shadcn's own components. Every theme variable has to have the same value too. `shadcn-components.ts` installs those components: shadcn's sources from `src/catalog/<version>/upstream`, compiled by shadcn's own code. The theme is the one that `shadcn init` gave the project.
  - The preview of an unedited design with what our link installs.
  - The same for the design in `made-with-controls`.
- Each comparison is of the computed styles of the examples on both pages, in every state, in light and dark. On a phone's width it is of the examples at rest. It also compares the fonts and the icons that the browser really draws, and fails if a font did not load. Each design is installed once, and all components in `compare/compared-components.ts` are compared on the same two pages. A failure names the component, the width, the element, the CSS property, the example and the state.
- `preview-matches-install.spec.ts` does the same comparison for designs of Nova with more unusual edits, and for one of an older version. `src/export/preview-classes.test.tsx` checks without a browser that every component gets the same classes, for such edits in every style.
- `fonts.spec.ts` checks that a design's fonts for headings, text and code really draw the text in the project, and that a second install replaces them. It also checks that a new font for code leaves the text of a Lyra project alone. Next.js is not tested here: the CLI adds fonts to a Next.js project in another way (see `src/export/README.md`), so try that by hand when you update `shadcn`.
- `designs.ts` has the designs for Nova, and `edits/` has their rules for each component except Button: other values in every state, rules that set the same property, and classes that meet the component's own.
- One of the designs is of an older version of shadcn's files: the one that `src/catalog/test-version` makes for tests. Its components have other variants, so `openInstalled` tells the examples in the project which rules there are. `project/src/catalog/live-rules.ts` reads that.
- `made-with-controls` changes the theme and every rule of a style through the adapters that the controls use, with a file for each component. A change that changes nothing is an error. If a style already starts with a value, use `setEither` with a second one.
- `designs.spec.ts` checks that Nova's designs change every rule of the compared components in every state, and that the controls do so in every style.
- `paste-css.spec.ts` does what the CSS tab of the export dialog tells a person to do, with what its copy buttons give, and compares the result with the preview in the same way. Its design also changes fonts.
- `zip.spec.ts` does what the Zip tab tells a person to do, in the same way. It also checks that the component files in the zip are the ones that `shadcn add` writes. It does this for a style of each icon library, because the command to copy has the packages of the icons.
- `compare` has the parts of that comparison.

When you update `shadcn` in the main `package.json`, update it here too.

## Test another style

A style that is new in the catalog gets all of these tests by itself. They fail until `new-projects` has its CSS file. Make a project with `shadcn init -t vite -b base -p <style>` and copy its `src/index.css`.

A build keeps six digits of a size, and the preview keeps all. So an edit such as a spacing of 0.28125rem can make a part 1/64 of a pixel larger in the preview. Choose another value for a test.

## Compare another component

1. Add a file like `compare/tabs.ts` with its examples, elements and states, and a line in `compare/compared-components.ts`. `fromCatalog` gives the variants, sizes and states that the catalog of the design lists.
2. Add its edits to `edits/` and to `made-with-controls/`, with a line in the `index.ts` of each.

An element can be a pseudo-element: `[role=tab]::after`. `statesOn` names the elements that the test hovers and focuses. A popup needs an example that holds it open.

A state can come from the test or from the example. The test makes elements look hovered and focused, because only the preview has the CSS for `data-shown-state`. It removes that attribute from the examples it compares. If an example is really disabled, checked, selected or open, use that example and leave the state out of `states`. The test takes such a state away for a moment, to see what it changes.

Some classes are for a state that the catalog does not list, because no control edits it: a pressed button, one in a ButtonGroup, a popup that closes or opens on another side. `otherState` is for those.

The comparison also fails if it cannot say much:

- An element is in no example, or no compared element has a rule of the catalog.
- A part is never in one of its states. Each part counts for itself: a disabled item does not count for the trigger.
- A design has a class for a state, and nothing changes in that state.

A pseudo-element does not count for the rules, because it has none of its own.
