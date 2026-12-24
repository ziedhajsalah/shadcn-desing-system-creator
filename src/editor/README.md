The editor screen: store, panels and controls.
May depend on `domain`, `properties`, `catalog`, `components` and `saved-designs`. Uses the preview and storage through interfaces only, and the list of components that the preview has samples of.

`routes/editor.tsx` creates the compiler, and gives it to `DesignEditor` with the repository and the id from the address. `DesignEditor` opens the design, creates its store and shows the `Editor`, or the reason why the design cannot be opened.

- `state/` holds the design with its undo history (`createDesignStore`), what the editor shows (`createViewStore`), and the hooks to read and change both.
- `theme/` has the theme sections, `rules/` the panel for components, `controls/` the controls they share.
- `color/` has `ColorField`, which edits any one colour with a picker and as text. `shadow/` has the parts of the shadow panel.
- `layout/` has the top bar, the list on the left and the panel on the right.
- `saving/` opens and saves designs. It has the menu at the name and the messages when saving fails.
- `history/` has the undo buttons and keys.
- `preview/` compiles the design after each edit, shows it in the iframe, and reports classes that do not work. Fonts that did not load are in the view store (`failedFonts`), and the Fonts section says so.
- `export/` has the dialog with a tab for each output: the install command, the theme as CSS to paste, a zip with the component files, that CSS and a guide, and the theme as token files for Figma.
- `upgrade/` has the line that offers the newest shadcn files, and the dialog that says what they change.
- `sharing/` has the dialog with the link to the design, opens such a link, and shows the banner of a shared design.

## What is selected

`selection` in the view store is a theme section, or a part of a component and one of its states. The list on the left, the panel's part and state fields, "Go to …" buttons and clicks in the preview all set it. The panel and the Component view follow it.

The state stays when someone goes to another part that has it. `selectionOf(found, stateId)` makes a selection that follows this rule, and `selectedState` reads the state from one.

After a click, the preview sends the names of the rules around the clicked element, and the state that the sample shows, if any. `rules/pick-clicked-part.ts` picks one of them, because a button has a base, a variant and a size. `preview/use-click-to-select.ts` selects it and remembers that it came from a click. `ClickHint` tells screen readers, and in a narrow window it shows a button that goes to the panel. The focus stays in the preview, and `keepInPlace` keeps what was clicked under the pointer.

## Versions of shadcn's files

The catalog belongs to the design, not to the editor: an upgrade changes it, and so does undo. `useDesign((design, catalog) => …)` and `useCatalog()` give the one that the design has now, and outside React `store.catalogOf(design)` does.

- `UpgradeNotice` offers the newest version when `useCanUpgrade()` says that the design has an older one. It is not an error, so it is one line that people can close for that design. "Upgrade…" in the menu at the name is the way back.
- `UpgradeDialog` shows what `upgradeDesign` in `domain/upgrade` lists, before anything changes. The upgrade itself is one edit, so it is one undo step and gets saved like any other.

## The keyboard and screen readers

Everything works without a mouse. Three things keep the ways short: `SkipButton` goes from the list on the left, or past the preview, to the controls, and Escape goes there from anywhere in the preview. All three call `focusControls` in `layout/controls-focus.ts`. The Tab order is top bar, list, controls, preview.

- What has the focus must not disappear under it. For a button that can go away, put `useKeepFocus(nextId)` on it as a ref, with the id of what gets the focus then. `OptionalLine` does it for a line of a property that only some values have. Base UI does this for menus and dialogs.
- A panel with bars that stay in view sets `--bars-above` and `--bars-below` to their heights, as `theme/colors/colors.tsx` does. The browser then scrolls what has the focus clear of them. Buttons in such a bar need it too: another bar can cover them.
- `role="status"` is for something that a person has to hear once: a selection that comes from a click, "Copied.", the first save. Nothing that changes with each step of a slider belongs there. An error next to a field has `role="alert"`, and the field points to it with `aria-describedby`.
- The colours of the editor are in `src/styles.css`. `input` is for every line that shows where a control is or what is selected, and has the 3:1 that WCAG asks for. `border` has less, so only use it for decoration.

`e2e/accessibility.spec.ts` and `e2e/focus-visible.spec.ts` check names, contrast and focus. Add new screens and popups there.

## The address

- `/editor?design=<id>` opens a saved design.
- `/editor?style=<style>` starts a new design. It gets an id at once, but is only stored when someone edits it. "New design…" goes to the home page first, where people choose the style.
- `/editor` opens the design that was edited last. If there is none, it starts a new one.
- `/editor#<payload>` starts a new design from a share link. Browser tests do it with `openEditor` from `e2e/support/editor.ts`.

A design from a file has no address of its own. `saved-designs/` saves it first, and then opens it as any saved design. If it cannot be saved, it opens as from a share link.

## Share links

The Share button packs the design into the part of the address after the `#`, which browsers do not send to the server.

- A design from a link gets an id of its own, as every new design does. So it never overwrites a saved one, and is only stored when someone edits it. Until then `SharedDesignBanner` is there, and a reload opens the link again.
- If a saved design already has its name, it gets another one when it opens, and the banner says so. `nameInLink` has the one from the link.
- `readLinkHash` leaves out what chat and mail programs add to links, such as a full stop.
- A checksum in the link finds what goes wrong on the way, such as a missing end. Anyone can calculate it, so `parseDesign` refuses what is not safe, and says why.
- `openLink` turns the reason why a link does not open into a text that says what to do. A new `DesignErrorCode` gets the general text, with its own message below it. Add it to `EXPLANATIONS` if there is something better to say.
- `shareLink` opens each link itself before it gives it to anyone.
- The browser does not load the page when only the part after the `#` changes. `useLinkInAddress` in `routes/` does it then, so that there is only one way in: the open design is saved, or the browser asks.

## Add a theme section

Add a file in `theme/`, and a line in `theme/theme-sections.ts`:

```tsx
export const shadows: ThemeSection = {
  id: "shadows",
  label: "Shadows",
  tokenIds: SHADOW_TOKEN_IDS,
  Panel: ShadowsPanel,
}
```

`Panel` has the controls only. The editor adds the title, the reset button and the dot, and works out from `tokenIds` whether anything has changed. Use `resetLabel` when "Reset" does not say enough.

## The panel for components

`rules/component-panel.tsx` edits one part in one state. Everything in it is a view of the part's class list, which `properties/` reads and writes. So the controls and "Other classes" cannot disagree.

- `PropertyPanel` has a `PropertyRow` for each property in `PROPERTY_GROUPS` that `isOffered` for the part. A row has a second line for dark mode where the part looks different there. Nobody can add such a line where there is none.
- `useProperty(property, place)` gives a line its `value`, what the part looks like without one (`inherited`), `isChanged`, `change(value)` and `reset()`. A line renders again only when one of these changes.
- A line is dark when the rule has a value, and grey when it has none. Then it shows what the part looks like, if that is certain, and a word that says where it comes from. `describe-reading.ts` has the words. A value that no control can show is there as its class.
- `RestoreButton` is the one button of a line: an arrow resets a value that was changed, a cross removes one that is as it was.
- `property-notes.ts` has short notes for things in a class list that would surprise someone. To add one, add an entry. With `goTo`, it gets a link to another part.
- `stronger-values.ts` says which variants or sizes have a value of their own, because the value of the base does not show there.
- A padding that follows the spacing of the card shows that spacing. `use-card-spacing.ts` looks it up.
- `OtherClassesField` has the classes that no control shows. It opens by itself when one of them does not work. A class that a design cannot contain (`domain/classes/findClassProblem`) stays in the field with the reason, and never gets into the design: a design with it could not be opened or installed again.

A new property appears by itself. A new `kind` needs a control: add a file in `rules/controls/`, and a line in `rules/controls/property-controls.ts`. A control gets the props in `property-control.ts` and returns a `MainLine`, with a `SubLine` for each further part of the value. `NumberLine` and `ChoiceSelect` do most of the work.

## The colours

`theme/colors/color-groups.ts` lists the theme colours with their names for people. `colorLabel(id)` gives the name of one.

The panel edits the mode that the preview shows, `colorScheme` in the view store. `ColorSchemeSwitch` changes it, here and in the top bar.

`ContrastReport` warns about text that is hard to read. `domain/color/contrast-pairs.ts` lists what it checks: add a pair there when a component shows a colour on another one.

## Edit the design in a panel

`useSharedToken(id)`, `useColorToken(scheme, id)` and `useRule(id)` give the `value`, the `startValue`, `isChanged`, `change(value)` and `reset()`. A component that uses one renders again only when that value changes.

Each `change` is one undo step. When many belong together, pass them a group and end it when the person is done:

```tsx
const primary = useColorToken("light", "primary")
const picking = useEditGroup()

<ColorField
  label="Main colour"
  value={primary.value}
  startingValue={primary.startValue}
  onChange={(value) => primary.change(value, picking)}
  onChangeEnd={picking.end}
/>
```

For a text field, end the group in `onBlur`. The undo keys belong to a text field from the first key until the browser's `change` event. A field that commits earlier, for example after a paste, has to send that event itself: `useTextDraft` with `draftEvents` does.

For a change to more than one value, call `useDesignStore().edit(change)` with a function from the old design to the new one. `domain/edit-design.ts` has the usual ones.

## Add an output to the export dialog

Add a file in `export/`, and a line in `export/export-outputs.ts`:

```tsx
export const zipOutput: ExportOutput = {
  id: "zip",
  label: "Zip",
  Panel: ZipOutput,
}
```

`Panel` only exists while its tab is open. `CopyField` shows a text with its copy button, and `DownloadButton` saves a file that the browser makes itself. When an output lacks something that the design has, say so with `LeftOutChanges` before the text to copy or the files. It names the changes, and has the button to an output with the whole design. The panel's `fonts` says whether the person's project also needs the fonts that the design keeps from its starting style. `StartingFontsOption` asks for that. `UnfinishedDesign` says what is wrong when `useCompileProblem()` finds a class that does not work: an output with component files cannot be used then.

## How a design is saved

`createAutosave` in `saving/` saves at most twice a second while the design changes. `saveWithPage` also saves when the page closes or goes to the background, and makes the browser ask first if that fails.

A tab never overwrites a version that it has not seen:

- When someone comes back to a tab without unsaved edits, it takes over the newest version. That is one undo step.
- When both tabs have edits, the second one stops saving and says so. The person can save a copy or go on with the other version.

`createDesignStore(design, getCatalog)` starts from any design. `store.subscribe(({ design }) => …)` runs after every change of the design, also after undo, and many times during a drag. `useSaving()` gives the id of the design, the repository and the autosave.
