import { FONT_TOKEN_IDS } from "@/domain/catalog"
import type { CatalogFont, FontTokenId } from "@/domain/catalog"
import { readFontChoice } from "@/domain/font-choice"
import type { ThemeFonts } from "@/domain/theme-fonts"
import type { RegistryItem } from "@/export/shadcn.server"

/** A font to install, and the font variable that the CLI sets to it. */
export interface FontUse {
  readonly token: FontTokenId
  readonly font: CatalogFont
}

export interface FontPlan {
  /** Each font once, also when two variables use it. */
  readonly uses: ReadonlyArray<FontUse>
  /** The font variables that the CLI does not set for a font in `uses`. */
  readonly variables: Readonly<Partial<Record<FontTokenId, string>>>
}

/** Splits a design's fonts into what the CLI installs and what we write. */
export function planFonts({ variables, fonts }: ThemeFonts): FontPlan {
  const uses: Array<FontUse> = []
  const written: Partial<Record<FontTokenId, string>> = {}

  for (const token of BODY_FIRST) {
    const value = variables[token]
    if (value === undefined) continue

    const choice = readFontChoice(value, fonts)
    if (choice.kind !== "catalog") {
      written[token] = value
      continue
    }
    let use = uses.find(({ font }) => font === choice.font)
    if (!use) uses.push((use = { token, font: choice.font }))
    const variable = variableOf(use)
    if (variable !== token) written[token] = `var(--${variable})`
  }
  return { uses, variables: written }
}

/** So that a heading with the body's font refers to the body, not the reverse. */
const BODY_FIRST = [
  "font-sans",
  ...FONT_TOKEN_IDS.filter((id) => id !== "font-sans"),
] as const

/**
 * Makes the JSON from which the CLI installs one font. With Next.js it adds the
 * font to `app/layout.tsx`, with `next/font/google`. In every other project it
 * installs the npm package and imports that in the CSS file.
 */
export function fontItem({ token, font }: FontUse): RegistryItem {
  const { importName, subsets, weights } = font.google
  const variable = variableOf({ token, font })
  return {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: `font-${font.id}`,
    title: font.label,
    type: "registry:font",
    font: {
      family: font.value,
      provider: "google",
      import: importName,
      variable: `--${variable}`,
      subsets: [...subsets],
      ...(weights && { weight: [...weights] }),
      dependency: font.packageName,
      // Without this, the CLI gives the whole page the font for code.
      ...(variable === "font-mono" && { selector: "code, kbd, pre, samp" }),
    },
  }
}

/**
 * The variable that holds a font. Usually the design's own, because the CLI then
 * replaces the font that a Next.js layout loads for it.
 *
 * Not for the fonts that `create-next-app` puts into the layout: when a font is
 * already imported there, the CLI skips it for `--font-sans` and `--font-mono`,
 * and leaves the text without a font. So these keep the names they have there.
 */
function variableOf({ token, font }: FontUse): string {
  return NEXT_VARIABLES.get(font.google.importName) ?? token
}

const NEXT_VARIABLES: ReadonlyMap<string, string> = new Map([
  ["Geist", "font-geist-sans"],
  ["Geist_Mono", "font-geist-mono"],
])
