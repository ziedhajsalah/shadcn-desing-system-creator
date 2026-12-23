import { getCatalog } from "@/catalog"
import { getComponentSources } from "@/catalog/sources.server"
import type { DesignError } from "@/domain/design-error"
import { unpackDesign } from "@/domain/link/unpack-design"
import { ok } from "@/domain/result"
import type { Result } from "@/domain/result"
import type { FontSelection } from "@/domain/theme-fonts"
import { compileDesign } from "@/export/compile-design.server"
import type { CompiledDesignSystem } from "@/export/exporter.server"

/**
 * Reads the design in a link and compiles it. Every output that the server
 * makes from a link starts here.
 *
 * An error is the link's fault, never ours, and its message is for people.
 */
export async function compileLink(
  payload: string,
  fonts: FontSelection
): Promise<Result<CompiledDesignSystem, DesignError>> {
  const design = unpackDesign(payload, getCatalog)
  if (!design.ok) return design

  const version = design.value.catalogVersion
  const catalog = getCatalog(version)
  const sources = getComponentSources(version)
  if (!catalog || !sources) {
    throw new Error(`Catalog ${version} has no component files.`)
  }
  return ok(await compileDesign(design.value, catalog, sources, fonts))
}
