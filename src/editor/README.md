The editor screen: store, panels and controls.
May depend on `domain`, `properties`, `catalog`, `components` and `saved-designs`. Uses the preview and storage through interfaces only.

`routes/editor.tsx` creates the compiler, and gives it to `DesignEditor` with the repository and the id from the address. `DesignEditor` opens the design, creates its store and shows the `Editor`, or the reason why the design cannot be opened.

- `state/` holds the design with its undo history (`createDesignStore`), what the editor shows (`createViewStore`), and the hooks to read and change both.
- `theme/` has the theme sections, `rules/` the panel for components, `controls/` the controls they share.
- `color/` has the colour field and its picker, `shadow/` the parts of the shadow panel.
- `layout/` has the top bar, the list on the left and the panel on the right.
- `saving/` opens and saves designs. It has the menu at the name and the messages when saving fails.
- `history/` has the undo buttons and keys.
- `preview/` compiles the design after each edit, shows it in the iframe, and reports classes that do not work. Fonts that did not load are in the view store (`failedFonts`), and the Fonts section says so.
- `export/` has the dialog with a tab for each output: the install command, and the theme as CSS to paste.

## The address

- `/editor?design=<id>` opens a saved design.
- `/editor?style=<style>` starts a new design. It gets an id at once, but is only stored when someone edits it.
- `/editor` opens the design that was edited last. If there is none, it starts a new one.
- `/editor#<payload>` starts a new design from a link, so it never overwrites a saved one. This works on the dev server only. Browser tests do it with `openEditor` from `e2e/support/editor.ts`.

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

`Panel` has the controls only. The editor adds the title, the reset button and the dot, and works out from `tokenIds` whether anything has changed.

## Edit the design in a panel

`useSharedToken(id)`, `useColorToken(scheme, id)` and `useRule(id)` give the `value`, the `startValue`, `isChanged`, `change(value)` and `reset()`. A component that uses one renders again only when that value changes.

Each `change` is one undo step. When many belong together, pass them a group and end it when the person is done:

```tsx
const primary = useColorToken("light", "primary")
const picking = useEditGroup()

<ColourPicker
  value={primary.value}
  onChange={(colour) => primary.change(colour, picking)}
  onCommit={picking.end}
/>
```

For a text field, end the group in `onBlur`. A native colour input says that it is done with the browser's `change` event, which React has no prop for:

```tsx
<input
  type="color"
  value={primary.value}
  onChange={(event) => primary.change(event.target.value, picking)}
  ref={(input) => {
    input?.addEventListener("change", picking.end)
    return () => input?.removeEventListener("change", picking.end)
  }}
/>
```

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

`Panel` only exists while its tab is open. `CopyField` shows a text with its copy button. When an output lacks something that the design has, say so with `LeftOutNotice` before the text to copy, and open the tab that has it with the panel's `showOutput(id)`.

## How a design is saved

`createAutosave` in `saving/` saves at most twice a second while the design changes. `saveWithPage` also saves when the page closes or goes to the background, and makes the browser ask first if that fails.

A tab never overwrites a version that it has not seen:

- When someone comes back to a tab without unsaved edits, it takes over the newest version. That is one undo step.
- When both tabs have edits, the second one stops saving and says so. The person can save a copy or go on with the other version.

`createDesignStore(design, getCatalog)` starts from any design. `store.subscribe(({ design }) => …)` runs after every change of the design, also after undo, and many times during a drag. `useSaving()` gives the id of the design, the repository and the autosave.
