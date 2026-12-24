import type { DesignSystem } from "@/domain/design-schema"
import { fail, ok } from "@/domain/result"
import { createId } from "@/storage/create-id"
import type {
  DesignRepository,
  Revision,
  StorageError,
} from "@/storage/design-repository"

interface MemoryRecord {
  readonly design: DesignSystem
  readonly revision: Revision
  readonly changedAt: Date
}

const NOT_FOUND: StorageError = {
  code: "not-found",
  message: "There is no such design.",
}

const CHANGED_ELSEWHERE: StorageError = {
  code: "changed-elsewhere",
  message: "This design was changed somewhere else.",
}

/** For tests. Repositories with the same records are like two open tabs. */
export function createMemoryDesignRepository(
  records = new Map<string, MemoryRecord>()
): DesignRepository {
  return {
    async list() {
      const designs = [...records]
        .map(([id, { design, changedAt }]) => ({
          id,
          name: design.name,
          style: design.style,
          catalogVersion: design.catalogVersion,
          changedAt,
        }))
        .sort((a, b) => b.changedAt.getTime() - a.changedAt.getTime())
      return ok({ designs, unreadable: [] })
    },

    async load(id) {
      const record = records.get(id)
      return record ? ok(record) : fail(NOT_FOUND)
    },

    async save(id, design, basedOn) {
      const record = records.get(id)
      if (!record && basedOn !== null) return fail(NOT_FOUND)
      if (record && record.revision !== basedOn) return fail(CHANGED_ELSEWHERE)

      const revision = createId()
      records.set(id, { design, revision, changedAt: new Date() })
      return ok(revision)
    },

    async remove(id) {
      records.delete(id)
      return ok(null)
    },
  }
}
