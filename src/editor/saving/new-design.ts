import { currentCatalog, getCatalog } from "@/catalog"
import type { StyleId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { quote } from "@/domain/design-error"
import type { DesignError } from "@/domain/design-error"
import { unusedName } from "@/domain/design-name"
import type { DesignSystem } from "@/domain/design-schema"
import { unpackDesign } from "@/domain/link/unpack-design"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import { findStyle } from "@/domain/starting-style"

/** What a design that is not saved yet starts from. */
export type DesignStart =
  | { readonly style: StyleId }
  /** The payload of a link to a design. */
  | { readonly payload: string }

export const DEFAULT_START = { style: "nova" } satisfies DesignStart

export function newDesign(
  start: DesignStart,
  taken: ReadonlyArray<string>
): Result<DesignSystem, DesignError> {
  if ("payload" in start) return unpackDesign(start.payload, getCatalog)

  if (!findStyle(currentCatalog, start.style)) {
    return fail({
      code: "unknown-style",
      message: `There is no style with the name ${quote(start.style)}.`,
    })
  }
  const name = unusedName("My design", taken)
  return ok(createDesign(currentCatalog, start.style, name))
}
