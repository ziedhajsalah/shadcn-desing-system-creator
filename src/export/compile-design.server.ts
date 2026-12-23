import type { Catalog } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { resolveDesign } from "@/domain/resolve-design"
import { themeFonts } from "@/domain/theme-fonts"
import type { FontSelection } from "@/domain/theme-fonts"
import type { CompiledDesignSystem } from "@/export/exporter.server"
import { applyRules } from "@/export/shadcn.server"

/**
 * Turns a design into finished component files.
 *
 * `sources` are the component files of the design's catalog, by component id.
 * Throws if the design was made with another catalog.
 */
export async function compileDesign(
  design: DesignSystem,
  catalog: Catalog,
  sources: ReadonlyMap<string, string>,
  fonts: FontSelection
): Promise<CompiledDesignSystem> {
  const { tokens, rules } = resolveDesign(design, catalog)

  return {
    name: design.name,
    catalogVersion: catalog.version,
    tokens,
    fonts: themeFonts(design, catalog, fonts),
    components: await Promise.all(
      [...sources].map(async ([id, source]) => ({
        id,
        source: await applyRules(source, rules),
      }))
    ),
    // From our own sources, never from the compiled ones: those hold text from
    // the link, and installing a package runs its code.
    dependencies: listPackages([...sources.values()]),
  }
}

function listPackages(sources: ReadonlyArray<string>): Array<string> {
  const packages = sources
    .flatMap((source) => [...source.matchAll(/ from "([^"]+)"$/gm)])
    .map(([, specifier = ""]) => packageName(specifier))
    .filter((name) => name !== "@" && name !== "react")
  return [...new Set(packages)].sort()
}

/** `@base-ui/react/button` becomes `@base-ui/react`, and `@/lib/x` an "@". */
function packageName(specifier: string): string {
  const [first = "", second = ""] = specifier.split("/")
  if (first === "@" || !first.startsWith("@")) return first
  return `${first}/${second}`
}
