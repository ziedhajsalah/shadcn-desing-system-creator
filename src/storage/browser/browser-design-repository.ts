import type { FindCatalog } from "@/domain/parse-design"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import { createId } from "@/storage/create-id"
import type {
  DesignRepository,
  DesignSummary,
  StorageError,
  UnreadableDesign,
} from "@/storage/design-repository"
import { readName, readRecord, writeRecord } from "./stored-record"

/** The part of the browser's `Storage` that this uses. */
export type TextStorage = Pick<
  Storage,
  "length" | "key" | "getItem" | "setItem" | "removeItem"
>

/** Other apps on localhost share the storage, so the key says whose it is. */
export const KEY_START = "shadcn-design-system-creator/design/"

/**
 * Keeps each design under a key of its own, so that damage to one leaves the
 * others alone.
 *
 * `openStorage` gives the storage, such as `() => window.localStorage`. That
 * already throws when the browser blocks it, and there is none on the server.
 *
 * The storage has to answer at once, as `localStorage` does. IndexedDB would not
 * finish a save that starts while the page closes.
 */
export function createBrowserDesignRepository(
  openStorage: () => TextStorage,
  findCatalog: FindCatalog
): DesignRepository {
  /** Runs at once, up to the end, and only then returns the promise. */
  async function withStorage<T>(
    action: (storage: TextStorage) => Result<T, StorageError>
  ): Promise<Result<T, StorageError>> {
    try {
      return action(openStorage())
    } catch (error) {
      return fail(isFull(error) ? FULL : UNAVAILABLE)
    }
  }

  return {
    list: () =>
      withStorage((storage) => {
        const designs: Array<DesignSummary> = []
        const unreadable: Array<UnreadableDesign> = []
        for (const id of storedIds(storage)) {
          const text = storage.getItem(KEY_START + id) ?? ""
          const record = readRecord(text, findCatalog)
          if (record.ok) {
            const { design, changedAt } = record.value
            const { name, style, catalogVersion } = design
            designs.push({ id, name, style, catalogVersion, changedAt })
          } else {
            unreadable.push({ id, name: readName(text), error: record.error })
          }
        }
        designs.sort((a, b) => b.changedAt.getTime() - a.changedAt.getTime())
        return ok({ designs, unreadable })
      }),

    load: (id) =>
      withStorage((storage) => {
        const text = storage.getItem(KEY_START + id)
        return text === null ? fail(NOT_FOUND) : readRecord(text, findCatalog)
      }),

    save: (id, design, basedOn) =>
      withStorage((storage) => {
        const text = storage.getItem(KEY_START + id)
        if (text === null && basedOn !== null) return fail(DELETED)
        if (text !== null) {
          const stored = readRecord(text, findCatalog)
          if (!stored.ok) return stored
          if (stored.value.revision !== basedOn) return fail(CHANGED_ELSEWHERE)
        }

        const revision = createId()
        const record = { revision, changedAt: new Date(), design }
        storage.setItem(KEY_START + id, writeRecord(record))
        return ok(revision)
      }),

    remove: (id) =>
      withStorage((storage) => {
        storage.removeItem(KEY_START + id)
        return ok(null)
      }),
  }
}

function storedIds(storage: TextStorage): ReadonlyArray<string> {
  return Array.from({ length: storage.length }, (_, index) =>
    storage.key(index)
  ).flatMap((key) =>
    key?.startsWith(KEY_START) ? [key.slice(KEY_START.length)] : []
  )
}

function isFull(error: unknown): boolean {
  return (
    error instanceof Error &&
    // The second is Firefox's name for it.
    ["QuotaExceededError", "NS_ERROR_DOM_QUOTA_REACHED"].includes(error.name)
  )
}

const FULL: StorageError = {
  code: "full",
  message: "This browser has no more room for designs.",
}

const UNAVAILABLE: StorageError = {
  code: "unavailable",
  message:
    "This browser does not let the app save designs. That can happen in a private window, or when cookies are blocked.",
}

const NOT_FOUND: StorageError = {
  code: "not-found",
  message:
    "This design is not in this browser. It may be deleted, or saved in another browser.",
}

const DELETED: StorageError = {
  code: "not-found",
  message: "This design was deleted, for example in another tab.",
}

const CHANGED_ELSEWHERE: StorageError = {
  code: "changed-elsewhere",
  message:
    "This design has other changes that are not here, for example from another tab.",
}
