The editor screen: store, panels and controls.
May depend on `domain`, `properties`, `catalog` and `components`. Uses the preview and storage through interfaces only.

- `useComponentCss` compiles the design after each edit and keeps the last CSS that worked.
- `PreviewFrame` shows a design in the preview's iframe.
- `installCommand` makes the command that installs a design.
- `trial/` is a temporary page to try these before the real editor exists. Delete the folder then.

On the dev server, `/editor#<payload>` opens the design in a link's payload. Browser tests do this with `openEditor` from `e2e/support/editor.ts`.
