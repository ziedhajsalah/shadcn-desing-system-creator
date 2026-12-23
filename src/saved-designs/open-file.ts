import { MAX_DESIGN_FILE_BYTES, readDesignFile } from "@/domain/design-file"
import type { DesignSystem } from "@/domain/design-schema"
import { packDesign } from "@/domain/link/pack-design"
import type { FindCatalog } from "@/domain/parse-design"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import type { DesignRepository } from "@/storage/design-repository"
import { UNREADABLE, explainFileError } from "./explain-file-error"
import type { FileProblem } from "./explain-file-error"
import { saveAsNew } from "./save-as-new"

/** The part of the editor's address that opens a design. */
export type DesignAddress =
  | { readonly search: { readonly design: string } }
  /** The payload of a link, for a design that is not saved. */
  | { readonly hash: string }

/**
 * Saves the design in a file as a new one, and gives its address. It never changes
 * a design that is there, also when the file was made from that.
 *
 * If this browser cannot save it, it opens as one from a link does. The editor then
 * says that it is not saved.
 */
export async function openFile(
  file: Blob,
  repository: DesignRepository,
  findCatalog: FindCatalog
): Promise<Result<DesignAddress, FileProblem>> {
  const design = await readFile(file, findCatalog)
  if (!design.ok) return design

  const saved = await saveAsNew(repository, design.value)
  if (saved.ok) return ok({ search: { design: saved.value } })

  const packed = packDesign(design.value)
  return packed.ok
    ? ok({ hash: packed.value.payload })
    : fail(explainFileError(packed.error))
}

async function readFile(
  file: Blob,
  findCatalog: FindCatalog
): Promise<Result<DesignSystem, FileProblem>> {
  let bytes: ArrayBuffer
  try {
    // Someone can choose a file of any size, and this is all that it takes to
    // find out that it is too large.
    bytes = await file.slice(0, MAX_DESIGN_FILE_BYTES + 1).arrayBuffer()
  } catch {
    return fail(UNREADABLE)
  }
  const design = readDesignFile(new Uint8Array(bytes), findCatalog)
  return design.ok ? design : fail(explainFileError(design.error))
}
