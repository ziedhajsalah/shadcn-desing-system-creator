Turns a design document into finished files. Server code only: every module is named `*.server.ts` and is loaded with a dynamic `import()` inside a route handler. The build fails if browser code imports one.
May depend on `domain` and `catalog`.

- `compileLink` reads the design in a link and compiles it. Every output that the server makes from a link starts here.
- `compileDesign` puts the classes of a design's rules into the component files. The result, a `CompiledDesignSystem`, has everything an output needs.
- `Exporter` turns a `CompiledDesignSystem` into one kind of output. To add an output, add a file with its exporter.
- `shadcn.server.ts` is the only module that uses the `shadcn` package. The version is pinned in `package.json` because its compiler can change without notice.
