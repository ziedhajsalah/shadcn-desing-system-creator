import { readFile } from "node:fs/promises"
import { basename } from "node:path"
import { RELEASE } from "./release.ts"
import type { ReadUpstreamFile } from "./upstream.ts"

const FOLDER = new URL(`../../src/catalog/${RELEASE.version}/`, import.meta.url)

/** Test helper. Reads a file of the current version's folder. */
export function readCommitted(path: string): Promise<string> {
  return readFile(new URL(path, FOLDER), "utf8")
}

/** Test helper. Stands in for GitHub, so that tests need no network. */
export const readCommittedUpstream: ReadUpstreamFile = (path) =>
  readCommitted(path === "LICENSE.md" ? path : `upstream/${basename(path)}`)
