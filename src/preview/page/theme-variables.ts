import type { ThemeTokens } from "@/domain/catalog"
import { needsCompile } from "@/preview/compiled-tokens"

type CssVariable = readonly [name: `--${string}`, value: string]

export interface ThemeVariables {
  /** For `:root`. */
  readonly root: ReadonlyArray<CssVariable>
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
        .filter(([id]) => !needsCompile(id))
        .map(([id, value]) => variable(id, value)),
      ...Object.entries(light).map(([id, value]) => variable(id, value)),
    ],
    dark: Object.entries(dark).map(([id, value]) => variable(id, value)),
  }
}

function variable(id: string, value: string): CssVariable {
  return [`--${id}`, value]
}
