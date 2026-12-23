import type { Catalog } from "@/domain/catalog"
import { quote } from "@/domain/design-error"
import type { DesignError } from "@/domain/design-error"
import { designSystemSchema } from "@/domain/design-schema"
import type { DesignSystem } from "@/domain/design-schema"
import { describeShapeError, unknownRule } from "@/domain/design-shape-error"
import { dropUnchanged } from "@/domain/drop-unchanged"
import { readValues } from "@/domain/read-values"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import { findStyle } from "@/domain/starting-style"

export type FindCatalog = (version: string) => Catalog | undefined

/**
 * Reads a design from a link, a file or browser storage. This is the one place
 * that decides what a design can contain.
 *
 * Everything that the result names exists, and every text in it is safe to write
 * into someone's project. The text can differ from what came in: a colour, for
 * example, is written again the way this app writes it.
 */
export function parseDesign(
  input: unknown,
  findCatalog: FindCatalog
): Result<DesignSystem, DesignError> {
  const shape = designSystemSchema.safeParse(input)
  if (!shape.success) return fail(describeShapeError(shape.error.issues))
  const design = shape.data

  const catalog = findCatalog(design.catalogVersion)
  // The version comes from the input. A plain object used as a lookup table
  // finds something for "constructor", so check what came back.
  if (catalog?.version !== design.catalogVersion) {
    return fail({
      code: "unknown-catalog-version",
      message: `This app does not have version ${quote(design.catalogVersion)} of the shadcn files, which this design needs.`,
    })
  }

  const style = findStyle(catalog, design.style)
  if (!style) {
    return fail({
      code: "unknown-style",
      message: `Unknown style ${quote(design.style)}.`,
    })
  }

  const unknownRuleId = Object.keys(design.rules).find(
    (id) => !Object.hasOwn(style.rules, id)
  )
  if (unknownRuleId !== undefined) return fail(unknownRule(unknownRuleId))

  const values = readValues(design, catalog)
  // After that, because it compares values as text.
  return values.ok ? ok(dropUnchanged(values.value, catalog)) : values
}
