The design document: types, validation, link encoding and contrast. Pure TypeScript.
May depend on small pure libraries only. No React and no other `src` folder (ESLint enforces this).

- `createDesign` makes a new, unedited design.
- `parseDesign` reads a design from outside the app. It checks that every style, variable and rule exists, but not what the values contain. Until M3-02 adds those checks, a design from a link is not safe to build or install.
- `resolveDesign` applies a design to its catalog and returns every variable and every rule. The preview and the export both start here.
- `dropUnchanged` removes edits that equal the starting value. Call it after changing a design.
- `color/readColor` turns text from people or links into a colour, and `color/formatColor` writes it back. A theme stores only what `formatColor` wrote.
- `color/findLowContrast` lists the text of a theme that is hard to read. `color/contrast-pairs.ts` says which colours it compares. `color/findContrastWarnings` groups them by text colour, and tells the person's own from those of the starting style.
- `shadow/readShadow` turns the text of a `box-shadow` into layers, and refuses anything else, such as `var()` or `url()`. `shadow/formatForTheme` writes them back: with the text of the starting value if nothing differs, so that `dropUnchanged` sees it. A theme stores only what `formatForTheme` wrote.
- `shadow/shadow-properties` reads and changes one property of a whole shadow, such as its blur, and keeps the proportions of its layers.
- `findRulesUsing` lists the rules that have a Tailwind utility, such as `shadow-md`.
- `edit-design` has the changes that the editor makes, as functions from a design to the next one, and tells which variables and rules are edited.
- `design-name` checks a name that someone typed, and finds a name for a new design that is not taken.
- `pixels` turns CSS lengths into pixels and back. `number-range` keeps a number in the range of a control.
- `readFontChoice` says which of the catalog's fonts the value of a font variable is, or that a heading font follows the body font.
- `themeCss` writes a design's theme as CSS to paste into a project, and `fontImports` the lines that load its fonts. It has every variable, but only the fonts that the design changes: the comments there and in `theme-fonts.ts` say why. It writes values as they are, so the warning at `parseDesign` applies.
- `link/packDesign` and `link/unpackDesign` turn a design into the text of a link and back, in the browser and on the server. Unpacking ends with `parseDesign`, so the same warning applies.
