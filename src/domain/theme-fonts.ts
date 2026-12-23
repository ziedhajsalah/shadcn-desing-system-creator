import { FONT_TOKEN_IDS } from "@/domain/catalog"
import type { Catalog, CatalogFont, FontTokenId } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { SAME_AS_BODY, readFontChoice } from "@/domain/font-choice"
import { resolveDesign } from "@/domain/resolve-design"
import { startingStyle } from "@/domain/starting-style"

/**
 * Which font variables to write into a project.
 *
 * With "changed", the project keeps its own font where the design has the one of
 * its starting style. A new project of that style has that font too, but not
 * always by the same name: Next.js loads Geist as "Geist", and the npm package
 * calls it "Geist Variable".
 *
 * "all" is for a project that was made with another style, or that still has the
 * fonts of an earlier version of the design.
 */
export type FontSelection = "changed" | "all"

/** How the address of an output says it, such as `/r/<payload>?fonts=all`. */
export function toFontsQuery(selection: FontSelection): string {
  return selection === "all" ? "?fonts=all" : ""
}

/** Reads it back, from the part of the address after the `?`. */
export function readFontsQuery(query: URLSearchParams): FontSelection {
  return query.get("fonts") === "all" ? "all" : "changed"
}

export interface ThemeFonts {
  readonly variables: Readonly<Partial<Record<FontTokenId, string>>>
  /** The fonts that the variables name. The project has to import each. */
  readonly fonts: ReadonlyArray<CatalogFont>
}

/** Throws if the design was made with another catalog. */
export function themeFonts(
  design: DesignSystem,
  catalog: Catalog,
  selection: FontSelection
): ThemeFonts {
  const start = startingStyle(design, catalog).tokens.shared
  const { shared } = resolveDesign(design, catalog).tokens

  const variables: Partial<Record<FontTokenId, string>> = {}
  for (const id of FONT_TOKEN_IDS) {
    if (selection === "all" || shared[id] !== start[id]) {
      variables[id] = shared[id]
    }
  }
  // A heading that follows the body font names it here. In a Next.js project,
  // `var(--font-sans)` would still be the font that the project started with.
  const body = variables["font-sans"]
  if (body !== undefined && shared["font-heading"] === SAME_AS_BODY) {
    variables["font-heading"] = body
  }

  const fonts = Object.values(variables)
    .map((value) => readFontChoice(value, catalog.fonts))
    .filter((choice) => choice.kind === "catalog")
    .map(({ font }) => font)
  return { variables, fonts: [...new Set(fonts)] }
}
