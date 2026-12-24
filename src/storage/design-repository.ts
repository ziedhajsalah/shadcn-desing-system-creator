import type { StyleId } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import type { Result } from "@/domain/result"

/** Keeps the designs of one person. No function throws or rejects. */
export interface DesignRepository {
  readonly list: () => Promise<Result<DesignList, StorageError>>
  readonly load: (id: string) => Promise<Result<StoredDesign, StorageError>>
  /**
   * Saves a version of a design. `basedOn` is the revision that it continues, or
   * null for a design that is not stored yet. If the stored version is another
   * one, or one that this app cannot read, it stays as it is and this fails.
   *
   * The page may close right after this call, with nobody left to wait for the
   * answer. So the design has to be on its way before the promise is returned.
   */
  readonly save: (
    id: string,
    design: DesignSystem,
    basedOn: Revision | null
  ) => Promise<Result<Revision, StorageError>>
  /** Also removes a design that this app cannot read. */
  readonly remove: (id: string) => Promise<Result<null, StorageError>>
}

/** Another one after every save. It says nothing about which came first. */
export type Revision = string

export interface StoredDesign {
  readonly design: DesignSystem
  readonly revision: Revision
}

export interface DesignList {
  /** The one that was changed last comes first. */
  readonly designs: ReadonlyArray<DesignSummary>
  /** Designs that are there, and that `load` fails for. */
  readonly unreadable: ReadonlyArray<UnreadableDesign>
}

export interface DesignSummary {
  readonly id: string
  readonly name: string
  readonly style: StyleId
  /** The version of shadcn's files that has the style. */
  readonly catalogVersion: string
  readonly changedAt: Date
}

export interface UnreadableDesign {
  readonly id: string
  /** Null if even that cannot be read. */
  readonly name: string | null
  readonly error: StorageError
}

export type StorageErrorCode =
  /** There is no design with this id. */
  | "not-found"
  | "damaged"
  /** A newer version of the app saved it, in a way that this one cannot read. */
  | "newer-version"
  /** The stored version is not the one that this version continues. */
  | "changed-elsewhere"
  | "full"
  /** Nothing can be stored or read at all. */
  | "unavailable"

export interface StorageError {
  /** For code that reacts to the reason. */
  readonly code: StorageErrorCode
  /** For people. It can quote stored text, so show it as text, not as HTML. */
  readonly message: string
}
