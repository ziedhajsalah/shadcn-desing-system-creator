Scripts that developers run by hand. They run in Node and are not part of the app.
May depend on `src/domain` and `src/catalog`.

`npm run sync-catalog` copies shadcn's files into `src/catalog/<version>`. To add a version, change `catalog/release.ts`, run it, then add the version to `src/catalog/index.ts`. If it has new fonts, install their packages and add them to `src/preview/page/fonts.css`.

`catalog/release.ts` names the commit to copy and the styles, in the order that the app shows them. The components have to be the same in every style, so each style gets a rule for the same parts.

It stops if shadcn's files contain something it does not recognise, or that the app does not handle:

- A theme setting, such as a menu colour, that is not shadcn's default. `catalog/theme-tokens.ts` has the list.
- An icon library that is not in `ICON_LIBRARY_IDS` in `src/domain/catalog.ts`.
- A rule with a selector other than one `cn-*` name. Vega has one, which `EXTRA_RULES` in `catalog/style-css.ts` names, with what shadcn does with it. Look up what shadcn installs before you add another.

`theme-tokens.test.ts` compares the theme of each style with the CSS file of a new project of that style, in `install-test/new-projects`. For a new version, make those projects again with `npx shadcn init`.
