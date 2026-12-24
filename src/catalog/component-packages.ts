import { iconLibraries } from "@/catalog/icon-libraries"
import type { CatalogFont, IconLibraryId } from "@/domain/catalog"

const PACKAGES = ["@base-ui/react", "class-variance-authority", "cn"]

/**
 * The npm packages that the finished component files import, apart from React. For
 * people who add the files by hand. With the install command, shadcn's CLI brings
 * the first ones, and a project that it has set up has those of its icons.
 *
 * Here and not read from the files, because the browser does not have those.
 * `src/export/zip.test.ts` compares them.
 */
export function componentPackages(
  iconLibrary: IconLibraryId
): ReadonlyArray<string> {
  return [...PACKAGES, ...iconLibraries[iconLibrary].packages]
}

interface ZipPackages {
  readonly iconLibrary: IconLibraryId
  /** Those of the theme in the zip. */
  readonly fonts: ReadonlyArray<CatalogFont>
}

/** Installs what the files in the zip need. */
export function installPackagesCommand({
  iconLibrary,
  fonts,
}: ZipPackages): string {
  const packages = [
    ...componentPackages(iconLibrary),
    ...fonts.map(({ packageName }) => packageName),
  ]
  return `npm install ${packages.join(" ")}`
}
