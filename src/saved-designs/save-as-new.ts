import { unusedName } from "@/domain/design-name"
import type { DesignSystem } from "@/domain/design-schema"
import { ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import { createId } from "@/storage/create-id"
import type {
  DesignRepository,
  StorageError,
} from "@/storage/design-repository"
import { takenNames } from "./taken-names"

/**
 * Saves the design next to those that are there, and gives its id. If its name is
 * taken, it gets another one.
 */
export async function saveAsNew(
  repository: DesignRepository,
  design: DesignSystem
): Promise<Result<string, StorageError>> {
  const name = unusedName(design.name, await takenNames(repository))
  const id = createId()
  const saved = await repository.save(id, { ...design, name }, null)
  return saved.ok ? ok(id) : saved
}
