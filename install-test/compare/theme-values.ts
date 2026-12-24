import type { ThemeTokens } from "@/domain/catalog"
import type { SamplePage } from "./sample-page"

/** A CSS property that can have the value of a variable, by the start of its name. */
const READ_THROUGH = [
  ["font-", "font-family"],
  ["shadow-", "box-shadow"],
  ["spacing", "width"],
  ["radius", "width"],
] as const

/** Every name in a theme, such as `primary` and `shadow-md`. */
export function listThemeVariables(tokens: ThemeTokens): Array<string> {
  const groups = [tokens.shared, tokens.light, tokens.dark]
  return [...new Set(groups.flatMap((group) => Object.keys(group)))]
}

/**
 * What the variables of a theme do in a page. Two pages can write the same value in
 * different ways, and only the browser knows that those are the same.
 *
 * `known` has the values that a page has no variable for.
 */
export function readThemeValues(
  { html }: SamplePage,
  names: ReadonlyArray<string>,
  known: Readonly<Record<string, string>> = {}
): Promise<Record<string, string>> {
  const variables = names.map((name) => ({
    name,
    known: known[name],
    property:
      READ_THROUGH.find(([start]) => name.startsWith(start))?.[1] ??
      "background-color",
  }))
  return html.evaluate((root, all) => {
    const { body } = root.ownerDocument
    const probe = body.appendChild(root.ownerDocument.createElement("div"))
    const values = all.map((one) => {
      const variable = `--${one.name}`
      const isSet = getComputedStyle(root).getPropertyValue(variable) !== ""
      // Without this, one that both pages lack would be the same on both.
      if (!isSet && !one.known) throw new Error(`The page has no ${variable}.`)
      probe.style.cssText = `${one.property}: ${one.known ?? `var(${variable})`}`
      return [one.name, getComputedStyle(probe).getPropertyValue(one.property)]
    })
    probe.remove()
    return Object.fromEntries(values)
  }, variables)
}
