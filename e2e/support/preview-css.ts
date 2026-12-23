import { expect } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"

declare global {
  interface Window {
    /** The CSS that the editor sent last. */
    latestCss?: string
    knownRules?: ReadonlySet<CSSRule>
  }
}

/** Remembers the CSS that the preview gets. Call this before opening the page. */
export async function watchPreviewCss(page: Page): Promise<void> {
  await page.addInitScript(() => {
    window.addEventListener("message", ({ data }) => {
      const message: unknown = data?.message
      if (
        typeof message === "object" &&
        message !== null &&
        "css" in message &&
        typeof message.css === "string"
      ) {
        window.latestCss = message.css
      }
    })
  })
}

/**
 * Expects that the browser has the same rules as if it had read the text that the
 * preview got last, in the same order and in the same layers. `html` is the root
 * element of the preview.
 */
export async function expectWholeStylesheet(html: Locator): Promise<void> {
  const { shown, wanted } = await html.evaluate(({ ownerDocument }) => {
    const sheet = new CSSStyleSheet()
    sheet.replaceSync(window.latestCss ?? "")
    const read = (from?: CSSStyleSheet) =>
      Array.from(from?.cssRules ?? [], ({ cssText }) => cssText)
    // The preview puts the CSS of the components after everything else.
    const last = Array.from(ownerDocument.styleSheets).at(-1)
    return { shown: read(last), wanted: read(sheet) }
  })
  expect(wanted.length).toBeGreaterThan(0)
  expect(shown).toEqual(wanted)
}

/**
 * How many rules are new since the last call. All of them, when the preview
 * replaced the whole stylesheet.
 */
export function countNewRules(html: Locator): Promise<number> {
  return html.evaluate(({ ownerDocument }) => {
    const list = (rules: CSSRuleList): Array<CSSRule> =>
      Array.from(rules).flatMap((rule) =>
        rule instanceof CSSGroupingRule
          ? [rule, ...list(rule.cssRules)]
          : [rule]
      )
    const last = Array.from(ownerDocument.styleSheets).at(-1)
    const rules = new Set(last ? list(last.cssRules) : [])
    const known = window.knownRules
    window.knownRules = rules
    return [...rules].filter((rule) => !known?.has(rule)).length
  })
}
