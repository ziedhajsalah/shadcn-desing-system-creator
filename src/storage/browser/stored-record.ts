import * as z from "zod/mini"
import type { DesignError } from "@/domain/design-error"
import { SCHEMA_VERSION } from "@/domain/design-schema"
import type { DesignSystem } from "@/domain/design-schema"
import { parseDesign } from "@/domain/parse-design"
import type { FindCatalog } from "@/domain/parse-design"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import type { Revision, StorageError } from "@/storage/design-repository"

/** What the browser keeps for each design, as JSON. */
export interface StoredRecord {
  readonly revision: Revision
  readonly changedAt: Date
  readonly design: DesignSystem
}

const recordSchema = z.object({
  revision: z.string(),
  changedAt: z.iso.datetime(),
  /** `parseDesign` checks it. */
  design: z.unknown(),
})

export function writeRecord(record: StoredRecord): string {
  return JSON.stringify(record)
}

export function readRecord(
  text: string,
  findCatalog: FindCatalog
): Result<StoredRecord, StorageError> {
  const record = recordSchema.safeParse(readJson(text))
  if (!record.success) return fail(damaged())
  const { revision, changedAt } = record.data

  const design = parseDesign(record.data.design, findCatalog)
  if (!design.ok) return fail(describe(design.error, record.data.design))
  return ok({
    revision,
    changedAt: new Date(changedAt),
    design: design.value,
  })
}

const namedSchema = z.object({ design: z.object({ name: z.string() }) })

/** The name in a record that `readRecord` fails for, if it has one. */
export function readName(text: string): string | null {
  const named = namedSchema.safeParse(readJson(text))
  return named.success ? named.data.design.name : null
}

/** Undefined, which is never a record, if it is not JSON. */
function readJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return undefined
  }
}

const versionSchema = z.object({
  schemaVersion: z.number().check(z.gt(SCHEMA_VERSION)),
})

function describe(error: DesignError, design: unknown): StorageError {
  const isNewer =
    versionSchema.safeParse(design).success ||
    // The app keeps every catalog that it ever had, so this one is to come.
    error.code === "unknown-catalog-version"
  if (!isNewer) return damaged(error.message)

  return {
    code: "newer-version",
    message:
      "A newer version of this app saved this design. Reload the page to get that version, then open the design again.",
  }
}

function damaged(detail = ""): StorageError {
  return {
    code: "damaged",
    message:
      `The saved data of this design is damaged, so the app cannot read it. ${detail}`.trim(),
  }
}
