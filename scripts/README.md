Scripts that developers run by hand. They run in Node and are not part of the app.
May depend on `src/domain` and `src/catalog`.

`npm run sync-catalog` copies shadcn's files into `src/catalog/<version>`. `catalog/release.ts` names the version, the commit to copy and the styles, in the order that the app shows them. The components have to be the same in every style, so each style gets a rule for the same parts.

It also makes the folders of the older versions again, from the files of shadcn in them, so that they keep up when a script changes.

It stops if shadcn's files contain something it does not recognise, or that the app does not handle:

- A theme setting, such as a menu colour, that is not shadcn's default. `catalog/theme-tokens.ts` has the list.
- An icon library that is not in `ICON_LIBRARY_IDS` in `src/domain/catalog.ts`.
- A rule with a selector other than one `cn-*` name. Vega has one, which `EXTRA_RULES` in `catalog/style-css.ts` names, with what shadcn does with it. Look up what shadcn installs before you add another.

## Add a version

1. Change the version and the commit in `catalog/release.ts`. The version is the year and month, because the newest one has to come last when they are sorted.
2. Run `npm run sync-catalog`.
3. Add the new catalog to `src/catalog/index.ts`, before the others.
4. If it has new fonts, install their packages and add them to `src/preview/page/fonts.css`. Keep the old ones, because old designs use them.
5. If `npm run typecheck` names an icon that is not there, add it to each file in `src/catalog/icons`.
6. Make the projects in `install-test/new-projects` again with `npx shadcn init`. `theme-tokens.test.ts` compares the theme of each style with the CSS file of a new project of that style.
7. Run `npm test`. This also writes the folder of the new version in `src/export/old-links`. Commit it with the rest.

The old versions stay. If a test in `src/export/old-links` fails, something changed what an old link installs: undo that, and never write the expected files again.

Then open a design of the older version in the dev server, and look at what "See what changes" says about it.
