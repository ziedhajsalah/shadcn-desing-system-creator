Our versioned copy of shadcn's style files and components, with each component's parts, variants and states, and the fonts shadcn offers, with their names on npm and in `next/font/google`. May depend on `domain`.

| Import                         | What it gives                                                                                         |
| ------------------------------ | ----------------------------------------------------------------------------------------------------- |
| `@/catalog`                    | `getCatalog(version)`, `catalogs` with every version, and `currentCatalog`. Safe in the browser       |
| `@/catalog/components/<id>`    | Components that run in this app, in the version and with the rules of `CatalogComponents` around them |
| `@/catalog/sources.server`     | `getComponentSources(version)`, the source text to export. Server only                                |
| `@/catalog/license.server`     | `getLicense(version)`, shadcn's licence for the zip. Server only                                      |
| `@/catalog/component-packages` | The npm packages that the components need, and the command for them                                   |
| `@/catalog/icon-libraries`     | The name and the npm packages of each icon library. Has no icons                                      |
| `@/catalog/icons`              | The icons themselves, for `CatalogComponents`. Only the preview page should load them                 |

## The styles

They are Nova, Vega, Maia, Lyra, Mira, Luma, Sera and Rhea. Each has:

- `rules`: the classes of each part. Every style has the same parts.
- `tokens`: the theme that a design starts from. `font-sans` is the font of the text in every style.
- `iconLibrary`: whose icons shadcn uses in this style: Hugeicons in Maia and Mira, Phosphor in Lyra, and Lucide in the others. `resolveDesign` in `domain` gives the one of a design. See "Icons".
- `projectTextFont`: the variable that a project of this style shows its text in. It is `font-mono` in Lyra, and `font-sans` in the others. `themeFonts` in `domain` needs it.

## Versions

A design names the version of shadcn's files that it was made with (`catalogVersion`). It opens, looks and installs as in that version until the person upgrades it. So a version never goes away, and what it installs never changes: `src/export/old-links` checks that.

- `currentCatalog` is the newest version. It is for new designs, and for the home page. For anything about a design, use `getCatalog(design.catalogVersion)`, or `useCatalog()` in the editor.
- `components/` picks the components of a version. A page only has `<CatalogComponents version rules>` around it, and uses `Button` or `buttonVariants` like the real ones. New rules render the components again, and they keep their state. Another version has other components, which start afresh. When a new version has a new component, add its file there and a line in `components/files.ts`.
- `scripts/README.md` says how to add a version.

`test-version/` makes an older version for tests out of the newest one: a copy with one or two differences of each kind that an upgrade can meet. `getCatalog("2026-01-test")` has it in the dev server and in Vitest, never in a production build. `src/export/production-build.test.ts` checks that. Playwright's tests get it from `e2e/support/older-version.ts`.

## The files of a version

`npm run sync-catalog` creates each version's folder. Do not edit those by hand:

| Path          | Contents                                                                                                                |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `catalog.ts`  | The data behind `@/catalog`. A component's `fingerprint` changes when shadcn changes more than the classes of its rules |
| `sources/`    | shadcn's components, with hard-coded looks moved into the rules of every style                                          |
| `preview/`    | The same components, with imports that work here. They get their classes and icons each time they render                |
| `upstream/`   | shadcn's own files, unchanged. The tests compare our versions with them                                                 |
| `source.json` | The shadcn commit everything comes from                                                                                 |
| `LICENSE.md`  | shadcn's MIT licence, which covers the whole folder                                                                     |

An install writes the classes of the rules into a component's file. `live-rules.ts` and `merge-rules.ts` do the same for the components in `preview/`, where the rules can change at any time. `src/export/preview-classes.test.tsx` checks that both give the same classes.

## Icons

shadcn's sources have an `<IconPlaceholder>` with the name of an icon in each library. An install writes the icon of one library there. The files in `preview/` keep the placeholder, and get it from `live-icons.tsx`. It draws the icon of the library that `<CatalogComponents icons={iconSets.phosphor}>` names, exactly as an install writes it: `src/export/preview-icons.test.tsx` compares the two for every icon. A page without `icons` can only show components that have none.

- `icons/` has a file for each library, with the icons that our pages use. If shadcn or an example page needs another one, add it to all three files. TypeScript says so when one is missing.
- Each icon of Hugeicons and Phosphor has an import of its own, because the packages have thousands. An import of the whole package makes the dev server read all of them.
- For another library, add it to `ICON_LIBRARY_IDS` in `domain`. TypeScript then asks for the rest.

Lucide has the ISC licence, and Hugeicons' free icons and Phosphor have the MIT licence. The zip has no icons in it, only imports from the packages, so it needs no licence of theirs.
