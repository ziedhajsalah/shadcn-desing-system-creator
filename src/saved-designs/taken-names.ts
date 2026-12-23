import type { DesignRepository } from "@/storage/design-repository"

/** The names that a new design should not get. None if they cannot be read. */
export async function takenNames(
  repository: DesignRepository
): Promise<ReadonlyArray<string>> {
  const saved = await repository.list()
  if (!saved.ok) return []
  const { designs, unreadable } = saved.value
  return [...designs, ...unreadable].flatMap(({ name }) => name ?? [])
}
