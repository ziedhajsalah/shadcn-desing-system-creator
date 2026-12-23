import { currentCatalog } from "@/catalog"
import type { DesignSystem } from "@/domain/design-schema"
import { resolveDesign } from "@/domain/resolve-design"
import { splitClassList } from "@/properties/class-list"
import { parseClassName } from "@/properties/class-name"
import type { ComparedComponent, ComponentState } from "./component"
import { findDifferences } from "./find-differences"
import type { PageStyles } from "./read-styles"

/**
 * Keeps track of what the preview really showed. A state that the test failed to
 * show, or an element that it did not find, is the same on both pages, so they
 * would match without having been compared.
 */
export interface Coverage {
  /** `atRest` is the same page in the first state. */
  readonly add: (state: string, styles: PageStyles, atRest: PageStyles) => void
  /**
   * Throws if an element was never there, or if a state never changed anything
   * although the design has classes for it.
   */
  readonly check: () => void
}

export function trackCoverage(
  { states, stateful, elements }: ComparedComponent,
  design: DesignSystem
): Coverage {
  const { rules } = resolveDesign(design, currentCatalog)
  const modifiers = new Set(
    stateful.ruleIds
      .flatMap((ruleId) => splitClassList(rules[ruleId] ?? ""))
      .flatMap((name) => parseClassName(name).modifiers)
  )
  const missing = new Set([
    ...states
      .slice(1)
      .filter((state) => modifiersOf(state).some((one) => modifiers.has(one)))
      .map(({ name }) => `the state "${name}"`),
    ...Object.keys(elements).map((name) => `the element "${name}"`),
  ])
  return {
    add: (state, styles, atRest) => {
      if (findDifferences(styles, atRest).differences.length > 0) {
        missing.delete(`the state "${state}"`)
      }
      for (const { element, values } of styles.elements) {
        if (values) missing.delete(`the element "${element}"`)
      }
    },
    check: () => {
      if (missing.size === 0) return
      throw new Error(`The preview never showed ${[...missing].join(", ")}.`)
    },
  }
}

/** Tailwind names its modifiers after the pseudo-classes and attributes. */
function modifiersOf({ pseudoClasses, attributes }: ComponentState) {
  return [...pseudoClasses, ...Object.keys(attributes)]
}
