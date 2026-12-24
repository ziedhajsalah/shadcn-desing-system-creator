import { readFile, readdir } from "node:fs/promises"
import { basename } from "node:path"
import { RELEASE } from "./release.ts"
import type { Release } from "./release.ts"

const CATALOG = new URL("../../src/catalog/", import.meta.url)

/** Reads a file from the folder of a version. */
export function readCommitted(
  path: string,
  version = RELEASE.version
): Promise<string> {
  return readFile(new URL(`${version}/${path}`, CATALOG), "utf8")
}

/** Stands in for GitHub: every folder has shadcn's own files too. */
export function readCommittedUpstream(
  path: string,
  version = RELEASE.version
): Promise<string> {
  return readCommitted(
    path === "LICENSE.md" ? path : `upstream/${basename(path)}`,
    version
  )
}

/** What each folder was made from, the newest version first. */
export async function listCommittedReleases(): Promise<ReadonlyArray<Release>> {
  const versions = (await readdir(CATALOG)).filter((name) => /^\d/.test(name))
  return Promise.all(
    versions
      .sort()
      .reverse()
      .map(async (version) => {
        const source = await readCommitted("source.json", version)
        return { ...(JSON.parse(source) as Omit<Release, "version">), version }
      })
  )
}
