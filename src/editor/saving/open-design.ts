import type { DesignError } from "@/domain/design-error"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import type { LinkError } from "@/editor/sharing/open-link"
import { takenNames } from "@/saved-designs/taken-names"
import type {
  DesignRepository,
  Revision,
  StorageError,
} from "@/storage/design-repository"
import { newDesign } from "./new-design"
import type { DesignStart, NewDesign } from "./new-design"

export type OpenError = StorageError | DesignError | LinkError

export interface OpenedDesign extends NewDesign {
  /** Null for a new design. */
  readonly revision: Revision | null
  /** Set when the storage does not work, so that nothing will be saved. */
  readonly problem: StorageError | null
}

/**
 * Opens the design with this id. If there is none, it makes the one that `start`
 * describes. That one is only stored once it is edited.
 */
export async function openDesign(
  repository: DesignRepository,
  id: string,
  start: DesignStart | null
): Promise<Result<OpenedDesign, OpenError>> {
  const stored = await repository.load(id)
  if (stored.ok) return ok({ ...stored.value, nameInLink: null, problem: null })

  const { error } = stored
  const isBlocked = error.code === "unavailable"
  if (!start || !(isBlocked || error.code === "not-found")) return fail(error)

  const started = newDesign(start, await takenNames(repository))
  if (!started.ok) return started
  return ok({
    ...started.value,
    revision: null,
    problem: isBlocked ? error : null,
  })
}

/**
 * The design to open when nobody said which: the one that was edited last. Null
 * if there is none. A design that cannot be read comes last, but it does come:
 * otherwise it would look as if everything was gone.
 */
export async function findLastEdited(
  repository: DesignRepository
): Promise<string | null> {
  const saved = await repository.list()
  if (!saved.ok) return null
  const { designs, unreadable } = saved.value
  return (designs[0] ?? unreadable[0])?.id ?? null
}
