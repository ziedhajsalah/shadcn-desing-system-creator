/**
 * Creates src/catalog/<version> from shadcn's repository.
 * Run it with `npm run sync-catalog`. What to copy is set in catalog/release.ts.
 */
import { fileURLToPath } from "node:url"
import { buildRelease } from "./catalog/build-release.ts"
import { RELEASE } from "./catalog/release.ts"
import {
  loadUpstream,
  readFromGitHub,
  readTailwindTheme,
} from "./catalog/upstream.ts"
import { replaceFolder } from "./catalog/write-folder.ts"

const { files, moved } = await buildRelease(
  RELEASE,
  await loadUpstream(readFromGitHub(RELEASE.commit), RELEASE.styles),
  await readTailwindTheme()
)
const folder = `src/catalog/${RELEASE.version}`
await replaceFolder(
  fileURLToPath(new URL(`../${folder}`, import.meta.url)),
  files
)

console.log(`Wrote ${files.size} files to ${folder}`)
console.log("Hard-coded classes moved into rules:")
for (const [component, classes] of moved) {
  console.log(`  ${component}: ${classes.length}`)
}
