export interface Release {
  /** The catalog's version, and the name of its folder. */
  readonly version: string
  /** The commit in shadcn's repository that the files come from. */
  readonly commit: string
  /** The styles to copy, by shadcn's names, in the order that the app shows. */
  readonly styles: ReadonlyArray<string>
}

/**
 * To make a new version of the catalog, change version and commit, and run
 * `npm run sync-catalog`. Never change the commit of a version that designs may
 * already use.
 */
export const RELEASE: Release = {
  version: "2026-12",
  // Tag shadcn@4.24.1, the release our `shadcn` package comes from.
  commit: "a3ba5d44947e53034ac124f728e20b3b5b20e53f",
  // All of them, in shadcn's order.
  styles: ["nova", "vega", "maia", "lyra", "mira", "luma", "sera", "rhea"],
}
