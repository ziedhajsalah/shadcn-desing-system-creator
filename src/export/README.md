Turns a design document into finished files. Server code only: every module is named `*.server.ts` and is loaded with a dynamic `import()` inside a route handler. The build fails if browser code imports one.
May depend on `domain`, `catalog`, and the app's name and `listNames` in `lib`.

- `compileLink` reads the design in a link and compiles it. Every output that the server makes from a link starts here.
- `compileDesign` puts the classes of a design's rules into the component files. The result, a `CompiledDesignSystem`, has everything an output needs.
- `Exporter` turns a `CompiledDesignSystem` into one kind of output. To add an output, add a file with its exporter.
- The CSS to paste is not made here. It needs only the theme, so the editor makes it itself with `themeCss` from `domain`.
- `respondToInstall` answers shadcn's CLI, for the route `/r/$payload`. `npm run test:install` checks the result in a real project.
- `respondToDownload` answers the export dialog with a zip, for the route `/download`. It reads the payload from the body of the request, and stops at the longest that a design can need.
- `zipExporter` makes that zip. To add a file to it, add a line to `CONTENTS` in `zip.server.ts`. The path of a file never comes from the design.
- `guide/` writes the zip's `README.md`. `writeGuide` has the text, and `theme-tables` the values of the theme. The name and the values of a design are someone else's text, so they only get in through the functions in `markdown.server.ts`, which keep them text. When the steps in the Zip tab of the editor change, change them here too.
- `respondToFont` answers the CLI when it asks for a font, for the route `/r/fonts/…`. `font-item.server.ts` decides which fonts it has to ask for.
- `shadcn.server.ts` is the only module that uses the `shadcn` package. `applyRules` prepares a component file for the CLI, and `finishComponent` does what the CLI does during an install, for a project with the icon library that it gets. `npm run test:install` checks that both ways give the same files. The version is pinned in `package.json` because its compiler can change without notice.

## Links stay the same

People keep links for years, and an install can happen at any time. So `old-links/` has a folder for each version of shadcn's files, with a link that has every kind of change, the design in it, and all that it installed when the version was new. `old-links.test.ts` compares that with what it installs now, and a failure shows the lines that differ.

- When it fails, the change is wrong, not the files. To change what an install gives, change it for new versions only.
- `npx vitest run src/export/old-links` writes the folder of a version that has none. Never use `-u` here: it would write over the old ones.
- The zip is not in there. `npm run test:install` checks that it has the same component files.

## Icons

The answer to the CLI leaves the icons open, and the CLI writes those that the project has in its `components.json`. The zip cannot know the project, so it has the icons of the style, and the command in the Zip tab and in the guide installs their packages. The CLI does not install the packages of the icons: `shadcn init` did that.

## Fonts in an install

The CLI only installs a font from an item of its own, so the answer at `/r/$payload` has an address for each font that the design changes. With `?fonts=all` it also has those of the starting style. What the CLI does with a font depends on the project:

- **Next.js:** it adds the font to `app/layout.tsx` with `next/font/google`, which downloads it from Google during the build. It does nothing, without a warning, when there is no such file: with the Pages Router, a `layout.js`, or a layout in a folder such as `app/[locale]`. The export dialog says what to do then.
- **Every other project:** it installs the font's npm package and imports that in the CSS file.

An item for `--font-sans` also makes that the font of the text. Two things need more than that:

- A project of the Lyra style shows its text in `--font-mono`. When a design changes its font for text or for code, or brings all fonts with `?fonts=all`, the answer has a rule for `html` that sets `font-sans`. It is outside every CSS layer, because a Next.js project has the class `font-mono` on `<html>`. The CSS to paste and the zip have the same rule.
- Some fonts can be in the layout of a Next.js project already, and the CLI does not expect that. They get a variable of their own, such as `--font-geist-mono`. `variableOf` in `font-item.server.ts` says which, and why.

`project-fonts.test.ts` works out for every style which fonts a project ends up with, and compares them with those of the preview.

A second install changes the font variables, so the new fonts win. In the CSS file, the old `@import` and package stay.

The addresses of the fonts start with the origin of the request. Behind a proxy that can be another address than people use, so hosting this app needs a fixed one there, from its settings. A cache in front of the app must not share answers between hosts.
