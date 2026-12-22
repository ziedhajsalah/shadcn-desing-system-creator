import { FONT_TYPES } from "../../src/domain/catalog.ts"
import type { CatalogFont } from "../../src/domain/catalog.ts"
import { readConstant } from "./typescript-source.ts"

interface FontDefinition {
  readonly name: string
  readonly title: string
  readonly type: string
  readonly family: string
  readonly dependency: string
}

/** Reads the fonts that shadcn offers from its font-definitions.ts. */
export function readFonts(source: string): ReadonlyArray<CatalogFont> {
  const definitions = readConstant(
    "font-definitions.ts",
    source,
    "FONT_DEFINITIONS"
  ) as ReadonlyArray<FontDefinition>

  return definitions.map((definition) => {
    const { name, title, family, dependency } = definition
    const type = FONT_TYPES.find((known) => known === definition.type)
    if (!type) {
      throw new Error(
        `font-definitions.ts: ${name} has the unknown type ${definition.type}`
      )
    }
    return {
      id: name,
      label: title,
      type,
      value: family,
      packageName: dependency,
    }
  })
}
