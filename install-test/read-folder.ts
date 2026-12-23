import { readFile, readdir } from "node:fs/promises"
import { join } from "node:path"

/** The text of each file, by its path in the folder. */
export async function readFolder(folder: string): Promise<Map<string, string>> {
  const entries = await readdir(folder, {
    recursive: true,
    withFileTypes: true,
  })
  const files = entries.filter((entry) => entry.isFile())
  return new Map(
    await Promise.all(
      files.map(async ({ name, parentPath }) => {
        const file = join(parentPath, name)
        const text = await readFile(file, "utf8")
        return [file.slice(folder.length + 1), text] as const
      })
    )
  )
}
