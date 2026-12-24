import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { currentCatalog } from "@/catalog"
import { iconLibraries } from "@/catalog/icon-libraries"
import type { IconLibraryId, StyleId } from "@/domain/catalog"

const FOLDER = fileURLToPath(new URL("new-projects", import.meta.url))

/** What shadcn's CLI gives a new project of one style, and not one of another. */
export interface NewProject {
  /** The path of the CSS file to start with. */
  readonly cssFile: string
  readonly iconLibrary: IconLibraryId
  /** Of its fonts and icons. */
  readonly packages: ReadonlyArray<string>
}

/** Throws if the catalog has a style that `new-projects` has no CSS file for. */
export async function readNewProject(styleId: StyleId): Promise<NewProject> {
  const style = currentCatalog.styles.find(({ id }) => id === styleId)
  if (!style) throw new Error(`The catalog has no style ${styleId}.`)
  const { iconLibrary } = style
  const cssFile = `${FOLDER}/${styleId}.css`
  const css = await readFile(cssFile, "utf8")
  const fonts = [...css.matchAll(/^@import "(@fontsource[^"]+)";/gm)]
  return {
    cssFile,
    iconLibrary,
    packages: [
      ...fonts.map(([, name = ""]) => name),
      ...iconLibraries[iconLibrary].packages,
    ],
  }
}

/** Whether a package has fonts or icons, so that not every project has it. */
export function isOfStyle(packageName: string): boolean {
  return (
    packageName.startsWith("@fontsource") ||
    Object.values(iconLibraries).some(({ packages }) =>
      packages.includes(packageName)
    )
  )
}
