import type { CssVariable } from "./theme-variables"

/**
 * Sets font variables on a rule, each once its font has loaded. Until then text
 * keeps the font it has. If the variable changed first, text would move twice:
 * to a system font while the new one loads, and then to the new one.
 *
 * Calls `onFailed` with the value of a variable if its font does not load.
 */
export function createFontSwitch(
  fonts: Pick<FontFaceSet, "load">,
  rule: Pick<CSSStyleDeclaration, "getPropertyValue" | "setProperty">,
  onFailed: (value: string) => void
): (variables: ReadonlyArray<CssVariable>) => void {
  const wanted = new Map<string, string>()

  async function change([name, value]: CssVariable) {
    // Every edit of a theme comes with its fonts. Setting the same value again
    // would make the browser style the whole page once more.
    if (wanted.get(name) === value) return
    wanted.set(name, value)
    // The first font replaces nothing, so there is nothing to keep.
    if (rule.getPropertyValue(name) === "") rule.setProperty(name, value)
    if (await failsToLoad(fonts, value)) onFailed(value)
    // Another font may have been chosen in the meantime. A font that failed is
    // set too: text shows in the next font that the value lists.
    if (wanted.get(name) === value) rule.setProperty(name, value)
  }

  return (variables) => {
    for (const variable of variables) void change(variable)
  }
}

/** Resolves when the font is there, or when it will not come. */
async function failsToLoad(
  fonts: Pick<FontFaceSet, "load">,
  value: string
): Promise<boolean> {
  try {
    await fonts.load(`1em ${value}`)
    return false
  } catch (error) {
    // The other possible error is for a value that names no font, such as
    // `var(--font-sans)`.
    return error instanceof DOMException && error.name === "NetworkError"
  }
}
