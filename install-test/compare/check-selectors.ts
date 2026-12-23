import { currentCatalog } from "@/catalog"
import type { ComparedComponent } from "./component"
import type { SamplePage } from "./sample-page"

/**
 * Throws if a selector finds an element that does not have the rule it is named
 * after. Both pages would show the same wrong element, so nothing else would tell.
 * Only the preview keeps the names of the rules on its elements.
 */
export async function checkSelectors(
  { html }: SamplePage,
  { samples, elements }: ComparedComponent
): Promise<void> {
  const ruleIds = new Set<string>(
    currentCatalog.components.flatMap(({ parts }) =>
      parts.map(({ ruleId }) => ruleId)
    )
  )
  const ofRules = Object.entries(elements).filter(([name]) => ruleIds.has(name))

  const wrong = await html.evaluate(
    (root, [names, selectors]) =>
      names.flatMap((sample) => {
        const cell = root.querySelector(`[data-sample="${sample}"]`)
        return selectors
          .filter(([ruleId, selector]) => {
            const found = cell?.querySelector(selector)
            return found && !found.classList.contains(ruleId)
          })
          .map(([ruleId]) => `${ruleId} in ${sample}`)
      }),
    [samples, ofRules] as const
  )
  if (wrong.length === 0) return
  throw new Error(`Another element was found for ${wrong.join(", ")}.`)
}
