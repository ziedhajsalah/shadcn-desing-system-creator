import { FONT_TOKEN_IDS } from "@/domain/catalog"
import type { ThemeTokens } from "@/domain/catalog"
import { needsCompile } from "@/preview/compiled-tokens"

export type CssVariable = readonly [name: `--${string}`, value: string]

export interface ThemeVariables {
  /** For `:root`. */
  readonly root: ReadonlyArray<CssVariable>
  /** For `:root` too, but a font has to load before it can show. */
  readonly fonts: ReadonlyArray<CssVariable>
  /** For `.dark`. */
  readonly dark: ReadonlyArray<CssVariable>
}

/** The CSS variables that show a theme on the preview page. */
export function themeVariables({
  shared,
  light,
  dark,
}: ThemeTokens): ThemeVariables {
  return {
    root: [
      ...Object.entries(shared)
        .filter(([id]) => !needsCompile(id) && !isFont(id))
        .map(([id, value]) => variable(id, value)),
      ...Object.entries(light).map(([id, value]) => variable(id, value)),
    ],
    fonts: FONT_TOKEN_IDS.map((id) => variable(id, shared[id])),
    dark: Object.entries(dark).map(([id, value]) => variable(id, value)),
  }
}

function isFont(id: string): boolean {
  return FONT_TOKEN_IDS.some((fontId) => fontId === id)
}

function variable(id: string, value: string): CssVariable {
  return [`--${id}`, value]
}
