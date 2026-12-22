The editor screen: store, panels and controls.
May depend on `domain`, `properties`, `catalog` and `components`. Uses the preview and storage through interfaces only.

`routes/editor.tsx` creates the design store and the compiler, and gives them to `Editor`.

- `state/` holds the design with its undo history (`createDesignStore`), what the editor shows (`createViewStore`), and the hooks to read and change both.
- `theme/` has the theme sections, `rules/` the panel for components, `controls/` the controls they share.
- `color/` has `ColorField`, which edits any one colour with a picker and as text. `shadow/` has the parts of the shadow panel.
- `layout/` has the top bar, the list on the left and the panel on the right.
- `history/` has the undo buttons and keys.
- `preview/` compiles the design after each edit, shows it in the iframe, and reports classes that do not work. Fonts that did not load are in the view store (`failedFonts`), and the Fonts section says so.
- `export/` has the dialog with the install command.

On the dev server, `/editor#<payload>` opens the design in a link's payload. Browser tests do this with `openEditor` from `e2e/support/editor.ts`.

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

For a text field, end the group in `onBlur`. The undo keys belong to a text field from the first key until the browser's `change` event. A field that commits earlier, as `ColorTextField` does after a paste, has to send that event itself.

For a change to more than one value, call `useDesignStore().edit(change)` with a function from the old design to the new one. `domain/edit-design.ts` has the usual ones.

## Load and save designs

`createDesignStore(design, getCatalog)` starts from any design. `store.subscribe(({ design }) => …)` runs after every change of the design, also after undo, and many times during a drag.
