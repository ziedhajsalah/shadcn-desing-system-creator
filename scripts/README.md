Scripts that developers run by hand. They run in Node and are not part of the app.
May depend on `src/domain` and `src/catalog`.

`npm run sync-catalog` copies shadcn's files into `src/catalog/<version>`. To add a version, change `catalog/release.ts`, run it, then add the version to `src/catalog/index.ts`. If it has new fonts, install their packages and add them to `src/preview/page/fonts.css`. It stops if shadcn's files contain something it does not recognise.
