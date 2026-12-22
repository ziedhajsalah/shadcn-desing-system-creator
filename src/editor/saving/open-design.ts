import type { DesignError } from "@/domain/design-error"
import type { DesignSystem } from "@/domain/design-schema"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import type {
  DesignRepository,
  Revision,
  StorageError,
} from "@/storage/design-repository"
import { newDesign } from "./new-design"
import type { DesignStart } from "./new-design"
import { takenNames } from "./taken-names"

export interface OpenedDesign {
  readonly design: DesignSystem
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
): Promise<Result<OpenedDesign, StorageError | DesignError>> {
  const stored = await repository.load(id)
  if (stored.ok) return ok({ ...stored.value, problem: null })

  const { error } = stored
  const isBlocked = error.code === "unavailable"
  if (!start || !(isBlocked || error.code === "not-found")) return fail(error)

  const design = newDesign(start, await takenNames(repository))
  if (!design.ok) return design
  return ok({
    design: design.value,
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
