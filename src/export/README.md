Turns a design document into finished files. Server code only: every module is named `*.server.ts` and is loaded with a dynamic `import()` inside a route handler. The build fails if browser code imports one.
May depend on `domain` and `catalog`.

- `compileLink` reads the design in a link and compiles it. Every output that the server makes from a link starts here.
- `compileDesign` puts the classes of a design's rules into the component files. The result, a `CompiledDesignSystem`, has everything an output needs.
- `Exporter` turns a `CompiledDesignSystem` into one kind of output. To add an output, add a file with its exporter.
- The CSS to paste is not made here. It needs only the theme, so the editor makes it itself with `themeCss` from `domain`.
- `respondToInstall` answers shadcn's CLI, for the route `/r/$payload`. `npm run test:install` checks the result in a real project.
- `shadcn.server.ts` is the only module that uses the `shadcn` package, apart from a test helper that does the rest of what its CLI does. The version is pinned in `package.json` because its compiler can change without notice.
