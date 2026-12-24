import type { Catalog, CatalogFont, ThemeTokens } from "@/domain/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { resolveDesign } from "@/domain/resolve-design"
import { themeFonts } from "@/domain/theme-fonts"
import type { FontSelection, ThemeFonts } from "@/domain/theme-fonts"

export interface ThemeCss {
  /** For the end of a project's CSS file, where it wins over what is there. */
  readonly css: string
  /** The fonts that `css` names. See `fontImports`. */
  readonly fonts: ReadonlyArray<CatalogFont>
}

/**
 * Writes the theme of a design as CSS for a project that uses shadcn.
 *
 * It has every variable, not only the changed ones:
 * - `:root` and `.dark` are equally strong, so a colour that is only in this
 *   `:root` would also replace the project's own colour for dark.
 * - Pasted below an older version, it also takes back what that one changed.
 * - It gives the same theme in a project that started with other colours.
 *
 * Fonts are the exception: see `FontSelection`.
 *
 * Throws if the design was made with another catalog.
 */
export function themeCss(
  design: DesignSystem,
  catalog: Catalog,
  selection: FontSelection
): ThemeCss {
  const { tokens } = resolveDesign(design, catalog)
  const fonts = themeFonts(design, catalog, selection)
  return { css: writeTheme(tokens, fonts), fonts: fonts.fonts }
}

/**
 * Makes the body font the font of all text in a project. See `setsTextFont`.
 *
 * It is in no layer, because it has to win over two things: the project's own rule
 * for `html`, and the class with a font that a Next.js layout gives `<html>`.
 */
export const TEXT_FONT_RULE = {
  selector: "html",
  declaration: "@apply font-sans",
} as const

/** The `css` of `themeCss`, for a design that is resolved already. */
export function writeTheme(
  { shared, light, dark }: ThemeTokens,
  { variables, setsTextFont }: ThemeFonts
): string {
  const css = [
    // Never with the design's name in it: a name can hold the end of a comment.
    `/* The theme of your design system. Keep it at the end of your CSS file.
   To update it, replace everything down to "End of the theme". */`,
    // Tailwind's radius-sm, radius-md and the others are made from this one.
    block(":root", { ...light, radius: shared.radius }),
    block(".dark", dark),
    // Where a class such as `shadow-md` takes its value from.
    block("@theme inline", {
      spacing: shared.spacing,
      ...variables,
      "shadow-sm": shared["shadow-sm"],
      "shadow-md": shared["shadow-md"],
      "shadow-lg": shared["shadow-lg"],
      "shadow-xl": shared["shadow-xl"],
    }),
    ...(setsTextFont
      ? [`${TEXT_FONT_RULE.selector} {\n  ${TEXT_FONT_RULE.declaration};\n}`]
      : []),
    "/* End of the theme */",
  ].join("\n\n")
  return `${css}\n`
}

/**
 * The lines that load fonts from their npm packages. CSS only allows an `@import`
 * at the top of a file.
 */
export function fontImports(fonts: ReadonlyArray<CatalogFont>): string {
  return fonts.map(({ packageName }) => `@import "${packageName}";\n`).join("")
}

function block(
  name: string,
  variables: Readonly<Record<string, string>>
): string {
  const lines = Object.entries(variables).map(
    ([id, value]) => `  --${id}: ${value};\n`
  )
  return `${name} {\n${lines.join("")}}`
}
