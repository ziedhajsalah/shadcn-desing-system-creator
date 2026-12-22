import type { CssVariable } from "./theme-variables"

/**
 * Sets font variables on a rule, each once its font has loaded. Until then text
 * keeps the font it has. If the variable changed first, text would move twice:
 * to a system font while the new one loads, and then to the new one.
 */
export function createFontSwitch(
  fonts: Pick<FontFaceSet, "load">,
  rule: Pick<CSSStyleDeclaration, "getPropertyValue" | "setProperty">
): (variables: ReadonlyArray<CssVariable>) => void {
  const wanted = new Map<string, string>()

  async function change([name, value]: CssVariable) {
    // Every edit of a theme comes with its fonts. Setting the same value again
    // would make the browser style the whole page once more.
    if (wanted.get(name) === value) return
    wanted.set(name, value)
    // The first font replaces nothing, so there is nothing to keep.
    if (rule.getPropertyValue(name) === "") rule.setProperty(name, value)
    await load(fonts, value)
    // Another font may have been chosen in the meantime.
    if (wanted.get(name) === value) rule.setProperty(name, value)
  }

  return (variables) => {
    for (const variable of variables) void change(variable)
  }
}

/** Resolves when the font is there, or when it will not come. */
async function load(
  fonts: Pick<FontFaceSet, "load">,
  value: string
): Promise<void> {
  try {
    await fonts.load(`1em ${value}`)
  } catch {
    // The file did not load, or the value names no font, as in
    // `var(--font-sans)`. Either way the value is as good as it gets: text shows
    // in the next font it lists.
  }
}
