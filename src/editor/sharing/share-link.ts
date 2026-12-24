import type { DesignSystem } from "@/domain/design-schema"
import { packDesign } from "@/domain/link/pack-design"
import { unpackDesign } from "@/domain/link/unpack-design"
import type { FindCatalog } from "@/domain/parse-design"
import { fail, ok } from "@/domain/result"
import type { Result } from "@/domain/result"

/**
 * The link that opens a design in another browser, or why there is none.
 * `origin` is this app's address, such as "https://example.com".
 */
export function shareLink(
  origin: string,
  design: DesignSystem,
  findCatalog: FindCatalog
): Result<string, string> {
  const packed = packDesign(design)
  if (!packed.ok) return fail(packed.error.message)
  const { payload } = packed.value

  // Better no link than one that does not open for the person who gets it.
  const opened = unpackDesign(payload, findCatalog)
  if (!opened.ok) return fail(opened.error.message)
  return ok(`${origin}/editor#${payload}`)
}
