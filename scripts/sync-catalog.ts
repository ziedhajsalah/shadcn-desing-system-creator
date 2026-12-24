/**
 * Creates src/catalog/<version> from shadcn's repository.
 * Run it with `npm run sync-catalog`. What to copy is set in catalog/release.ts.
 *
 * It makes the folders of older versions again too, from the files of shadcn that
 * they have. So all of them fit the app when this script changes.
 */
import { fileURLToPath } from "node:url"
import { buildRelease } from "./catalog/build-release.ts"
import {
  listCommittedReleases,
  readCommittedUpstream,
} from "./catalog/committed-release.ts"
import { RELEASE } from "./catalog/release.ts"
import type { Release } from "./catalog/release.ts"
import {
  loadUpstream,
  readFromGitHub,
  readTailwindTheme,
} from "./catalog/upstream.ts"
import type { ReadUpstreamFile } from "./catalog/upstream.ts"
import { replaceFolder } from "./catalog/write-folder.ts"

const older = (await listCommittedReleases()).filter(
  ({ version }) => version !== RELEASE.version
)
for (const release of older) {
  await writeRelease(release, (path) =>
    readCommittedUpstream(path, release.version)
  )
}
const moved = await writeRelease(RELEASE, readFromGitHub(RELEASE.commit))

console.log("Hard-coded classes moved into rules:")
for (const [component, classes] of moved) {
  console.log(`  ${component}: ${classes.length}`)
}

async function writeRelease(release: Release, read: ReadUpstreamFile) {
  const built = await buildRelease(
    release,
    await loadUpstream(read, release.styles),
    await readTailwindTheme()
  )
  const folder = `src/catalog/${release.version}`
  await replaceFolder(
    fileURLToPath(new URL(`../${folder}`, import.meta.url)),
    built.files
  )
  console.log(`Wrote ${built.files.size} files to ${folder}`)
  return built.moved
}
