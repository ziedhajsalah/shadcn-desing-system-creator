Our versioned copy of shadcn's style files and components, with each component's parts, variants and states, and the fonts shadcn offers. May depend on `domain`.

| Import                                 | What it gives                                                             |
| -------------------------------------- | ------------------------------------------------------------------------- |
| `@/catalog`                            | `currentCatalog` and `getCatalog(version)`. Safe in the browser           |
| `@/catalog/sources.server`             | `getComponentSources(version)`, the source text to export. Server only    |
| `@/catalog/<version>/preview/<id>.tsx` | Components that run in this app and keep their `cn-*` names for restyling |

`npm run sync-catalog` creates each version's folder. Do not edit those by hand:

| Path          | Contents                                                                |
| ------------- | ----------------------------------------------------------------------- |
| `catalog.ts`  | The data behind `@/catalog`                                             |
| `sources/`    | shadcn's components, with hard-coded looks moved into rules             |
| `preview/`    | The same components, with imports and icons that work here              |
| `upstream/`   | shadcn's own files, unchanged. The tests compare our versions with them |
| `source.json` | The shadcn commit everything comes from                                 |
| `LICENSE.md`  | shadcn's MIT licence, which covers the whole folder                     |

A style's rules are in the order they must have in CSS. Where two rules style the same element, the later one has to win.
