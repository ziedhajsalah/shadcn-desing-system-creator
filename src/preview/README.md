The page inside the preview iframe, and the web worker that compiles its CSS.
May depend on `domain`, `catalog` and `components`, not on `editor`.

- `preview-compiler.ts` is the interface the editor uses: a design goes in, the CSS of its components comes out.
- `views.ts` lists what the preview can show: the components, or an example page.
- `protocol.ts` has the messages between the editor and the iframe.
- `theme.css` is the theme of a shadcn project. The page and the compiler both use it.
- `compiler/` implements the interface with Tailwind in a web worker. Only the rules and the shadows need it.
- `page/` is the iframe's page. All other theme variables are CSS variables that it sets itself, so they show without a compile.
- `page/page.css` is the page's own stylesheet. The page does not load the app's `styles.css`, and `styles.css` ignores this folder.
- `page/component-page.tsx` shows the components one by one. `page/examples/` has the example pages, a folder for each.

`page/fonts.css` has the `@font-face` rules of every font in the catalog, from the npm packages that shadcn's CLI installs too. The browser only downloads the fonts that are used, so nothing else has to choose them. When a font changes, `page/font-switch.ts` first loads the new one, so that text does not show in a system font in between. If a font does not load, the page tells the editor with a `font-failed` message, and text shows in the next font of the value. Chromium does not try that font again until the page reloads.

To show another component, add a file to `page/samples/` and use it in `component-page.tsx`. Put a `data-sample` attribute around each example, so that tests can find it. `install-test` copies this folder into a real project, so example pages do not belong in it.

To add an example page, add it to `views.ts`. TypeScript then asks for the page in `preview-page.tsx`. An example page:

- uses only the components from `src/catalog/<version>/preview`, plain elements and text,
- has colours, sizes and fonts from the theme (`bg-card`, `gap-4`, `font-heading`), so that it follows the design,
- has no `shadow-*` classes. Shadows need the compiler (see above), so on a page they would be Tailwind's own,
- brings its own `<main>` and `<h1>`,
- can have links and forms that do nothing: `stay-on-page.ts` stops them from leaving the page,
- spreads `noAutofill` on text fields, so that password managers leave them alone.

An installed component has all its classes in one list, where `cn` removes the ones that a later class replaces. In the preview each rule is CSS of its own and the browser decides. `rules-to-css.ts` covers the cases where that would look different, except for a component's own layout classes: see `install-test/known-differences.ts`.

Tailwind's version is pinned because `modifier-order.ts` uses a function that Tailwind calls unstable.
