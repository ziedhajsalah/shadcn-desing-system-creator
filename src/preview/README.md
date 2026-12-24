The page inside the preview iframe, and the web worker that compiles its CSS.
May depend on `domain`, `catalog` and `components`, not on `editor`.

- `preview-compiler.ts` is the interface the editor uses: a design goes in, the class lists of its rules and the CSS for them come out.
- `views.ts` lists what the preview can show: the components, or an example page.
- `protocol.ts` has the messages between the editor and the iframe.
- `theme.css` is the theme of a shadcn project. The page and the compiler both use it.
- `compiler/` implements the interface with Tailwind in a web worker. Only the rules and the shadows need it.
- `page/` is the iframe's page. All other theme variables are CSS variables that it sets itself, so they show without a compile.
- `page/stylesheet/` puts that CSS on the page. See "Edits show fast".
- `page/page.css` is the page's own stylesheet. The page does not load the app's `styles.css`, and `styles.css` ignores this folder.
- `page/component-page.tsx` shows the component that is selected in the editor, or all of them, with the examples in `page/samples/`. `page/examples/` has the example pages, a folder for each.

`page/fonts.css` has the `@font-face` rules of every font in the catalog, from the npm packages that shadcn's CLI installs too. The browser only downloads the fonts that are used, so nothing else has to choose them. When a font changes, `page/font-switch.ts` first loads the new one, so that text does not show in a system font in between. If a font does not load, the page tells the editor with a `font-failed` message, and text shows in the next font of the value. Chromium does not try that font again until the page reloads.

## Edits show fast

The compiler answers with the CSS of the whole page, and an edit changes one or two of its 1,000 rules. With a new text in the `<style>` element, the browser would style every element again. On a slow computer, that takes longer than all the rest. So `page/stylesheet/` changes only the rules that differ:

- `split-rules.ts` splits the CSS into its rules, and `find-rule-edits.ts` finds the steps from the old ones to the new ones. Both are plain functions on text.
- `live-stylesheet.ts` makes these steps in the browser. If the browser does not have exactly the rules of the text afterwards, it puts the whole text there. That happens for as long as the CSS has a selector that this browser does not know.

The result always has to be what the whole text would give, because the order of the rules decides which one wins. `e2e/live-stylesheet.spec.ts` compares the two.

Components have transitions, so an edit would fade in. `page/without-transitions.ts` switches them off for the elements that get other classes, and cancels those that start anyway. Starting and cancelling them for a hundred buttons takes longer than the edit.

A rule for `:root`, an `@property` and an `@keyframes` still make the browser style the whole page. So `compiler/build-css.ts` asks Tailwind for all variables of the theme at the start, not only for those in use. Otherwise the first `text-xl` would add one to `:root`.

## Samples

`page/samples/` has a file for each component that the Component view can show, with every variant, size and state. To add one, add a file and a line in `samples/index.ts`.

- `SampleTable` puts an example in each cell, with the name that tests find it by: `button/outline/lg`, or `button/outline/default/hover` for one that shows a state. Outside a table, put `data-sample` around each example.
- `showState("hover")` gives the props that make an element show a state. They include `data-shown-state`, so the state can be read from the element. An example without it shows no state in particular. A small card shows the state "small", because a card has no rule for each size. `showStateOf` does the same for an element that the component renders itself, such as the close button of a dialog.
- `useOptions` lists the variants or sizes that a component has in the design's version. The list in the file only gives their order.
- `stayAsItIs` keeps a tab, a checkbox or a popup as it is when someone clicks it. The click only selects the part and the state in the editor. The example pages have ones that work.
- `LabelledSample` is for one that is too large for a table.
- `install-test` copies the folder and `page/icons.tsx` into a real project. So the files use only the components from `src/catalog/components`, the icons from `page/icons.tsx`, plain elements, text, images written in the file, Base UI's portal and each other.
- Every class of a rule should have an example that it applies to. `WithIcon` puts an icon beside a text, for the classes that make the space there smaller. A state that would confuse a person here, such as a popup that closes, is only in `install-test/compare`.
- `e2e/samples.spec.ts` checks that a person can see every part of a component, in every state that it can be in. The catalog and `src/properties/states.ts` list those.

A page cannot switch on `:hover` or `:focus`. So `compiler/show-states.ts` changes the compiled CSS: each `:hover` also applies to `data-shown-state="hover"`, and the same for the focus. What the real mouse and keyboard do stays as it is. This is only in the preview, never in what gets installed. It has one gap: on a device without a mouse, `not-hover:` classes also apply to the examples that show hover.

### Popups that stay open

`HeldList` and `HeldDialog` in `samples/layout/` show the list of a select and a dialog, always open. They are the real components, with settings that the example pages do not have:

- `open`, and `stayAsItIs` for `onOpenChange`: nothing that a person clicks or presses closes them.
- `PopupPlace` gives them a place in the page, and `container` puts the portal there. So they cover nothing else and scroll with the page. A dialog's place is a box with `contain-content`, which its overlay fills as it fills a window in an app.
- `modal={false}` and no focus: the rest of the page still works, and typing in the editor goes on. The Tab key goes through them in order, like the rest of the page.

They open once, so their animation does not play again when a rule changes.

## Clicks

`page/watch-clicks.ts` finds out what a person clicked, also when that is disabled or opens a popup. The element still does what it always does. The page sends the names of its rules, the `cn-*` classes, and those of the elements around it, and the state that the example shows. The editor picks a part and answers with a `selection` message. An element of one component can be made of another: the close button of a dialog is a Button. It then counts as a part of the dialog. If that has a rule, `page/mark-elements.ts` draws a line around its elements for a second. For a state such as hover, that is only the example that shows it.

## Escape

A page can have more than a hundred stops for the Tab key. So `page/watch-escape.ts` tells the editor when someone presses Escape and nothing is open that it could close, with a `leave` message. The editor then gives the focus to its controls. The popups that are held open do not count.

## Example pages

To add an example page, add it to `views.ts`. TypeScript then asks for the page in `preview-page.tsx`. An example page:

- uses only the components from `src/catalog/components`, the icons from `page/icons.tsx`, plain elements and text,
- has colours, sizes and fonts from the theme (`bg-card`, `gap-4`, `shadow-md`, `font-heading`), so that it follows the design,
- puts `buttonVariants()` inside `cn()`, as Button does, so that a size can replace classes of the base,
- brings its own `<main>` and `<h1>`,
- can have links and forms that do nothing: `stay-on-page.ts` stops them from leaving the page,
- spreads `noAutofill` on text fields, so that password managers leave them alone.

## The same look as after an install

The components look as they do after an install, because they get the same classes in the same way:

- `CatalogComponents` around the page says which version of the components it shows, and gives them the classes of their rules. `cn` combines those with the component's own.
- The compiler writes one stylesheet for all classes on the page: those of the rules, of the components and of the pages. So they are in Tailwind's order, as in a project. `compiler/static-classes.ts` finds those that no rule has.
- Class lists, CSS and the name of the icon library come in one message, and the page changes all of it before the browser paints.
- The icons are from the library that a new project of the style has. That is also so on the example pages: `page/icons.tsx` has their icons by what they mean, with the name in each library. `src/catalog/README.md` says how that works.
- An element also keeps the names of its rules, such as `cn-button`, in its `class` attribute. An install removes them. No CSS uses them, and the compiler refuses a class that does.

Tailwind skips a class that it does not know without an error. `compiler/known-classes.ts` finds those with a function that Tailwind calls unstable, so its version is pinned.
