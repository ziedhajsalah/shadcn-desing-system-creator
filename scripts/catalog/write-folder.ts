import { mkdir, rm, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"

/** Makes the folder hold exactly these files. Keys are paths inside it. */
export async function replaceFolder(
  folder: string,
  files: ReadonlyMap<string, string>
): Promise<void> {
  await rm(folder, { recursive: true, force: true })
  for (const [path, text] of files) {
    const target = join(folder, path)
    await mkdir(dirname(target), { recursive: true })
    await writeFile(target, text)
  }
}
