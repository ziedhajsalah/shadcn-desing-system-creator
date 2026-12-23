/**
 * The npm packages that the finished component files import, apart from React. For
 * people who add the files by hand: shadcn's CLI installs them by itself.
 *
 * Here and not read from the files, because the browser does not have those.
 * `src/export/zip.test.ts` compares them.
 */
export const COMPONENT_PACKAGES: ReadonlyArray<string> = [
  "@base-ui/react",
  "class-variance-authority",
  "cn",
  "lucide-react",
]
