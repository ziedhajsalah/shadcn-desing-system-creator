import type { ThemeTokens } from "@/domain/catalog"
import type { ColorScheme } from "@/preview/protocol"
import { createFontSwitch } from "./font-switch"
import { createLiveStylesheet } from "./stylesheet/live-stylesheet"
import { themeVariables } from "./theme-variables"
import { changeWithoutTransitions } from "./without-transitions"

/** The parts of the preview page's look that the editor controls. */
export interface PreviewSurface {
  setTheme: (tokens: ThemeTokens) => void
  /** `setClasses` puts the classes that the CSS is for on the components. */
  setComponentCss: (css: string, setClasses: () => void) => void
  setColorScheme: (scheme: ColorScheme) => void
  /** Removes everything it added to the page. */
  remove: () => void
}

export function createPreviewSurface(
  page: Document,
  /** Called with the value of a font variable. */
  onFontFailed: (value: string) => void
): PreviewSurface {
  const themeStyle = addStyle(page)
  const root = addRule(themeStyle, ":root")
  const dark = addRule(themeStyle, ".dark")
  const switchFonts = createFontSwitch(page.fonts, root, onFontFailed)
  const componentStyle = createLiveStylesheet(page)

  let shownTheme = ""

  return {
    setTheme(tokens) {
      const variables = themeVariables(tokens)
      // The editor sends the theme on every edit, but setting even the same
      // values makes the browser style the whole page again. Shadows are not
      // among the variables, so dragging one does not come past this line.
      const theme = JSON.stringify(variables)
      if (theme === shownTheme) return
      shownTheme = theme

      changeWithoutTransitions(page, () => {
        // Not CSS text: here, a value that is not valid CSS is ignored and cannot
        // break the values after it.
        for (const [name, value] of variables.root) {
          root.setProperty(name, value)
        }
        for (const [name, value] of variables.dark) {
          dark.setProperty(name, value)
        }
        switchFonts(variables.fonts)
      })
    },
    setComponentCss(css, setClasses) {
      changeWithoutTransitions(page, () => {
        // The CSS first: a popup measures itself when its classes change.
        componentStyle.setCss(css)
        setClasses()
      })
    },
    setColorScheme(scheme) {
      changeWithoutTransitions(page, () => {
        page.documentElement.classList.toggle("dark", scheme === "dark")
      })
    },
    remove() {
      themeStyle.remove()
      componentStyle.remove()
      page.documentElement.classList.remove("dark")
    },
  }
}

function addStyle(page: Document): HTMLStyleElement {
  return page.head.appendChild(page.createElement("style"))
}

function addRule(
  { sheet }: HTMLStyleElement,
  selector: string
): CSSStyleDeclaration {
  // At the end: by default it goes first, and then ":root" would beat ".dark".
  const rule =
    sheet?.cssRules[sheet.insertRule(`${selector} {}`, sheet.cssRules.length)]
  if (!(rule instanceof CSSStyleRule)) {
    throw new Error(`The browser did not add the rule ${selector}.`)
  }
  return rule.style
}
