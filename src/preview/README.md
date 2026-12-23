The page inside the preview iframe, and the web worker that compiles its CSS.
May depend on `domain`, `catalog` and `components`, not on `editor`.

- `preview-compiler.ts` is the interface the editor uses: a design goes in, the class lists of its rules and the CSS for them come out.
- `views.ts` lists what the preview can show: the components, or an example page.
- `protocol.ts` has the messages between the editor and the iframe.
- `theme.css` is the theme of a shadcn project. The page and the compiler both use it.
- `compiler/` implements the interface with Tailwind in a web worker. Only the rules and the shadows need it.
- `page/` is the iframe's page. All other theme variables are CSS variables that it sets itself, so they show without a compile.
- `page/page.css` is the page's own stylesheet. The page does not load the app's `styles.css`, and `styles.css` ignores this folder.
- `page/component-page.tsx` shows the component that is selected in the editor, or all of them, with the examples in `page/samples/`. `page/examples/` has the example pages, a folder for each.

`page/fonts.css` has the `@font-face` rules of every font in the catalog, from the npm packages that shadcn's CLI installs too. The browser only downloads the fonts that are used, so nothing else has to choose them. When a font changes, `page/font-switch.ts` first loads the new one, so that text does not show in a system font in between. If a font does not load, the page tells the editor with a `font-failed` message, and text shows in the next font of the value. Chromium does not try that font again until the page reloads.

## Samples

`page/samples/` has a file for each component that the Component view can show, with every variant, size and state. To add one, add a file and a line in `samples/index.ts`. The editor uses that list too, to say what the view does not show yet.

- `SampleTable` puts an example in each cell, with the name that tests find it by: `button/outline/lg`, or `button/outline/default/hover` for one that shows a state. Outside a table, put `data-sample` around each example.
- `showState("hover")` gives the props that make an element show a state. They include `data-shown-state`, so the state can be read from the element. An example without it shows no state in particular.
- `install-test` copies the folder into a real project. So the files use only the components from `src/catalog/<version>/preview`, plain elements, text, icons and each other.

A page cannot switch on `:hover` or `:focus`. So `compiler/show-states.ts` changes the compiled CSS: each `:hover` also applies to `data-shown-state="hover"`, and the same for the focus. What the real mouse and keyboard do stays as it is. This is only in the preview, never in what gets installed. It has one gap: on a device without a mouse, `not-hover:` classes also apply to the examples that show hover.

## Clicks

`page/watch-clicks.ts` finds out what a person clicked, also when that is disabled or opens a popup. The element still does what it always does. The page sends the names of its rules, the `cn-*` classes, and those of the elements around it, and the state that the example shows. The editor picks a part and answers with a `selection` message. If that has a rule, `page/mark-elements.ts` draws a line around its elements for a second. For a state such as hover, that is only the example that shows it.

## Example pages

To add an example page, add it to `views.ts`. TypeScript then asks for the page in `preview-page.tsx`. An example page:

- uses only the components from `src/catalog/<version>/preview`, plain elements and text,
- has colours, sizes and fonts from the theme (`bg-card`, `gap-4`, `shadow-md`, `font-heading`), so that it follows the design,
- puts `buttonVariants()` inside `cn()`, as Button does, so that a size can replace classes of the base,
- brings its own `<main>` and `<h1>`,
- can have links and forms that do nothing: `stay-on-page.ts` stops them from leaving the page,
- spreads `noAutofill` on text fields, so that password managers leave them alone.

## The same look as after an install

The components look as they do after an install, because they get the same classes in the same way:

- `src/catalog/live-rules.ts` gives each component the classes of its rules, and `cn` combines them with the component's own.
- The compiler writes one stylesheet for all classes on the page: those of the rules, of the components and of the pages. So they are in Tailwind's order, as in a project. `compiler/static-classes.ts` finds those that no rule has.
- Class lists and CSS come in one message, and the page changes both before the browser paints.
- An element also keeps the names of its rules, such as `cn-button`, in its `class` attribute. An install removes them. No CSS uses them, and the compiler refuses a class that does.

Tailwind skips a class that it does not know without an error. `compiler/known-classes.ts` finds those with a function that Tailwind calls unstable, so its version is pinned.
