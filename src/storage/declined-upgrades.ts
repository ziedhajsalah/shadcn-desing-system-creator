/**
 * Remembers which designs stay on an older version of shadcn's files, because
 * someone closed the offer of a newer one. No function throws.
 */
export interface DeclinedUpgrades {
  /** `version` is the one that was offered. A later one is a new offer. */
  readonly has: (designId: string, version: string) => boolean
  readonly add: (designId: string, version: string) => void
}
