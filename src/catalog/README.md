Our versioned copy of shadcn's style files and components, with each component's parts, variants and states, and the fonts shadcn offers, with their names on npm and in `next/font/google`. May depend on `domain`.

The styles are Nova, Vega, Maia, Lyra, Mira, Luma, Sera and Rhea. Each has:

- `rules`: the classes of each part. Every style has the same parts.
- `tokens`: the theme that a design starts from. `font-sans` is the font of the text in every style.
- `iconLibrary`: whose icons shadcn uses in this style. `preview/` has Lucide's for every style.
- `projectTextFont`: the variable that a project of this style shows its text in. It is `font-mono` in Lyra, and `font-sans` in the others. `themeFonts` in `domain` needs it.

| Import                                 | What it gives                                                          |
| -------------------------------------- | ---------------------------------------------------------------------- |
| `@/catalog`                            | `currentCatalog` and `getCatalog(version)`. Safe in the browser        |
| `@/catalog/sources.server`             | `getComponentSources(version)`, the source text to export. Server only |
| `@/catalog/license.server`             | `getLicense(version)`, shadcn's licence for the zip. Server only       |
| `@/catalog/component-packages`         | The npm packages that the components need, and the command for them    |
| `@/catalog/<version>/preview/<id>.tsx` | Components that run in this app, with the classes of any rules         |
| `@/catalog/live-rules`                 | `RulesContext`, which gives those components their rules               |

`npm run sync-catalog` creates each version's folder. Do not edit those by hand:

| Path          | Contents                                                                                                               |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `catalog.ts`  | The data behind `@/catalog`                                                                                            |
| `sources/`    | shadcn's components, with hard-coded looks moved into the rules of every style                                         |
| `preview/`    | The same components, with imports and icons that work here. They read the classes of their rules each time they render |
| `upstream/`   | shadcn's own files, unchanged. The tests compare our versions with them                                                |
| `source.json` | The shadcn commit everything comes from                                                                                |
| `LICENSE.md`  | shadcn's MIT licence, which covers the whole folder                                                                    |

An install writes the classes of the rules into a component's file. `merge-rules.ts` does the same for the components in `preview/`, where the rules can change at any time. `src/export/preview-classes.test.tsx` checks that both give the same classes.
