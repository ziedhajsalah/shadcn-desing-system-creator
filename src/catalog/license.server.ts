import { folderOf } from "./index"

/** Server only, because only the zip needs it. */
const files = import.meta.glob<string>("./*/LICENSE.md", {
  query: "?raw",
  import: "default",
  eager: true,
})

/**
 * shadcn's licence, which has to stay with copies of its files. Throws if there is
 * no such version.
 */
export function getLicense(version: string): string {
  const text = files[`./${folderOf(version)}/LICENSE.md`]
  if (!text) throw new Error(`Catalog ${version} has no licence.`)
  return text
}
