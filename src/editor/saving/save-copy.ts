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

/** Saves the design as a new one, and gives the id of that. */
export async function saveCopy(
  repository: DesignRepository,
  design: DesignSystem
): Promise<Result<string, StorageError>> {
  const name = unusedName(`${design.name} copy`, await takenNames(repository))
  const id = createId()
  const saved = await repository.save(id, { ...design, name }, null)
  return saved.ok ? ok(id) : saved
}
