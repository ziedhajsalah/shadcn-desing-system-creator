The design document: types, validation, link encoding and contrast. Pure TypeScript.
May depend on small pure libraries only. No React and no other `src` folder (ESLint enforces this).

- `createDesign` makes a new, unedited design.
- `parseDesign` reads a design from outside the app. It checks that every style, variable and rule exists, but not what the values contain. Until M3-02 adds those checks, a design from a link is not safe to build or install.
- `resolveDesign` applies a design to its catalog and returns every variable and every rule. The preview and the export both start here.
- `dropUnchanged` removes edits that equal the starting value. Call it after changing a design.
- `color/readColor` turns text from people or links into a colour, and `color/formatColor` writes it back. A theme stores only what `formatColor` wrote.
- `color/findLowContrast` lists the text of a theme that is hard to read. `color/contrast-pairs.ts` says which colours it compares. `color/findContrastWarnings` groups them by text colour, and tells the person's own from those of the starting style.
- `edit-design` has the changes that the editor makes, as functions from a design to the next one, and tells which variables and rules are edited.
- `pixels` turns CSS lengths into pixels and back, and keeps them in a range.
- `readFontChoice` says which of the catalog's fonts the value of a font variable is, or that a heading font follows the body font.
- `link/packDesign` and `link/unpackDesign` turn a design into the text of a link and back, in the browser and on the server. Unpacking ends with `parseDesign`, so the same warning applies.
