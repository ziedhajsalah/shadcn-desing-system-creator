export interface Release {
  /** The catalog's version, and the name of its folder. */
  readonly version: string
  /** The commit in shadcn's repository that the files come from. */
  readonly commit: string
}

/**
 * To make a new version of the catalog, change both values and run
 * `npm run sync-catalog`. Never change the commit of a version that designs may
 * already use.
 */
export const RELEASE: Release = {
  version: "2026-12",
  // Tag shadcn@4.24.1, the release our `shadcn` package comes from.
  commit: "a3ba5d44947e53034ac124f728e20b3b5b20e53f",
}
