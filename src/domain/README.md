The design document: types, validation, link encoding and contrast. Pure TypeScript.
May depend on small pure libraries only. No React and no other `src` folder (ESLint enforces this).

- `createDesign` makes a new, unedited design.
- `parseDesign` reads a design from outside the app: a link, a file or browser storage. It is the one place that decides what a design can contain, so what it returns is safe to build and install. "What a design can contain" below has the rules.
- `resolveDesign` applies a design to its catalog and returns every variable and every rule. The preview and the export both start here.
- `dropUnchanged` removes edits that equal the starting value. Call it after changing a design.
- `color/readColor` turns text from people or links into a colour, and `color/formatColor` writes it back. A theme stores only what `formatColor` wrote.
- `color/findLowContrast` lists the text of a theme that is hard to read. `color/contrast-pairs.ts` says which colours it compares, and in which styles. `color/findContrastWarnings` groups them by text colour, and tells the person's own from those of the starting style.
- `shadow/readShadow` turns the text of a `box-shadow` into layers, and refuses anything else, such as `var()` or `url()`. `shadow/formatForTheme` writes them back: with the text of the starting value if nothing differs, so that `dropUnchanged` sees it. A theme stores only what `formatForTheme` wrote.
- `shadow/shadow-properties` reads and changes one property of a whole shadow, such as its blur, and keeps the proportions of its layers.
- `findRulesUsing` lists the rules that have a Tailwind utility, such as `shadow-md`.
- `edit-design` has the changes that the editor makes, as functions from a design to the next one, and tells which variables and rules are edited.
- `upgrade/upgradeDesign` moves a design to another version of the catalog, and lists what that changes in it. A value that the person changed stays. `upgrade/merge-classes` does that for a class list that shadcn changed too: the classes that the person removed stay away, and the ones that they added stay and win. `canUpgrade` says whether the new version still has the style.
- `design-name` checks a name that someone typed, and finds a name for a new design that is not taken.
- `toFileName` makes a design's name safe for a file, on every system.
- `design-file` writes a design as the file in the zip, and reads such a file. Reading ends with `parseDesign`, and has the size limit of a link. For a file that people mix up with it, such as the zip itself, it says which one is right.
- `changedComponents` lists the components that a design changes.
- `pixels` turns CSS lengths into pixels and back. `number-range` keeps a number in the range of a control.
- `readFontChoice` says which of the catalog's fonts the value of a font variable is, or that a heading font follows the body font.
- `themeCss` writes a design's theme as CSS to paste into a project, and `fontImports` the lines that load its fonts. It has every variable, but only the fonts that the design changes: the comments there and in `theme-fonts.ts` say why. It writes values as they are, and trusts `parseDesign` to have read them. `writeTheme` does the same for a design that is compiled already.
- `themeFonts` says which font variables an output has to set. A project of the Lyra style shows its text in the font for code, so a design can also need a rule for the font of the text: `setsTextFont`.
- `figmaTokens` writes the theme as two token files that Figma imports as variables, and says what it had to leave out. `design-token` has the format of one value. `color/findOutsideSrgb` lists the colours that Figma gets a little different.
- `link/packDesign` and `link/unpackDesign` turn a design into the text of a link and back, in the browser and on the server. Unpacking ends with `parseDesign`. `link/checksum` finds links that were damaged on their way. It does not stop anyone who makes a link on purpose.
- `findPart` finds the component and the part that a rule belongs to, and `nameOf` gives their name for people.

## What a design can contain

Anyone can make a link or a file by hand, and its text ends up in the project of the person who installs the design: in TypeScript strings, in JSX attributes and in CSS. shadcn's compiler does not make that text safe. So `parseDesign` says what is allowed, and refuses the rest. `read-values.ts` has the parts together.

| Text                    | Rule                                                               |
| ----------------------- | ------------------------------------------------------------------ |
| Style, variables, rules | Only those of the catalog                                          |
| Name                    | `readDesignName`: up to 60 letters, digits and a few signs         |
| Colours, shadows        | Read, and written again by `formatColor` and `formatForTheme`      |
| Radius, spacing         | A length in rem or px from 0 to 100px, written again in rem        |
| Fonts                   | The values of the catalog's fonts, and for headings "same as body" |
| Classes                 | `classes/findClassProblem`, see below                              |

A value that equals the starting value is always fine.

A class stays as it was typed, because Tailwind has too many to list. These rules make it harmless:

- Only plain ASCII, without double quotes, backslashes, braces, semicolons and backticks. `$` and `<` only where they compare, as in `[href$=pdf]` and `(width<=40rem)`.
- Brackets and single quotes are complete, and there are no comments.
- Only the functions and at-rules in `classes/allowed-names.ts`. None of them loads anything. A list of forbidden ones would not do: `image-set('https://…')` loads a picture without `url()`.
- Up to 500 characters.

Whether Tailwind knows a class is another question. The preview answers it, and an unknown class does nothing.

The editor uses `findClassProblem` for "Other classes", so it never makes a design that `parseDesign` refuses. A new control that writes text of its own needs the same care: `src/properties/property-suite.ts` checks what the controls write.

`src/export/unsafe-links.test.ts` has the links and files that must be refused, and `src/export/real-designs.test.ts` the designs that must come back letter by letter.
