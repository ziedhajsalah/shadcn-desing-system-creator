import { currentCatalog, getCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { unpackDesign } from "@/domain/link/unpack-design"

export function uneditedDesign(): DesignSystem {
  return createDesign(currentCatalog, "nova", "My design")
}

/**
 * The browser tests open a design of their own with `/editor#<payload>`.
 *
 * Only on the dev server. Until M3-02 checks what a link contains, nobody may be
 * sent a link to a design they have not seen.
 */
export function startingDesign(): DesignSystem {
  const payload = window.location.hash.slice(1)
  if (!import.meta.env.DEV || payload === "") return uneditedDesign()

  const design = unpackDesign(payload, getCatalog)
  if (!design.ok) throw new Error(design.error.message)
  return design.value
}
