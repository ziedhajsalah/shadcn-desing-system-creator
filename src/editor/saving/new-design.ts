import { currentCatalog, getCatalog } from "@/catalog"
import type { StyleId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import { quote } from "@/domain/design-error"
import type { DesignError } from "@/domain/design-error"
import { unusedName } from "@/domain/design-name"
import type { DesignSystem } from "@/domain/design-schema"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import { findStyle } from "@/domain/starting-style"
import { openLink } from "@/editor/sharing/open-link"
import type { LinkError } from "@/editor/sharing/open-link"

/** What a design that is not saved yet starts from. */
export type DesignStart =
  | { readonly style: StyleId }
  /** The payload of a link to a design. */
  | { readonly payload: string }

export const DEFAULT_START = { style: "nova" } satisfies DesignStart

export interface NewDesign {
  readonly design: DesignSystem
  /** What the link calls a design that comes from one. Null for any other. */
  readonly nameInLink: string | null
}

/** `taken` has the names that it should not get. */
export function newDesign(
  start: DesignStart,
  taken: ReadonlyArray<string>
): Result<NewDesign, DesignError | LinkError> {
  if ("payload" in start) return openLink(start.payload, taken, getCatalog)

  if (!findStyle(currentCatalog, start.style)) {
    return fail({
      code: "unknown-style",
      message: `There is no style with the name ${quote(start.style)}.`,
    })
  }
  const name = unusedName("My design", taken)
  const design = createDesign(currentCatalog, start.style, name)
  return ok({ design, nameInLink: null })
}
