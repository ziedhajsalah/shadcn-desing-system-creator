import type { ElementHandle, JSHandle } from "@playwright/test"
import type { RuleId } from "@/domain/catalog"
import type { ComparedComponent } from "./component"
import type { PartInState } from "./part-states"

/** The computed styles of one element. */
export interface ElementStyles {
  readonly sample: string
  /** One of the names in `ComparedComponent.elements`. */
  readonly element: string
  /** The names of its rules. Only an element in the preview has them. */
  readonly rules: ReadonlyArray<RuleId>
  /** The states that it is in now, also only in the preview. */
  readonly states: ReadonlyArray<PartInState>
  /** In the order of `PageStyles.properties`. Null if there is no such element. */
  readonly values: ReadonlyArray<string> | null
}

export interface PageStyles {
  readonly properties: ReadonlyArray<string>
  readonly elements: ReadonlyArray<ElementStyles>
}

interface FoundElement {
  readonly sample: string
  readonly element: string
  readonly pseudoElement: string | undefined
  readonly found: Element | null
}

/**
 * Finds the elements once, for every read. Later, a selector such as
 * `[data-selected]` could find another element, or none.
 */
export function findElements(
  html: ElementHandle<Element>,
  { samples, elements }: Pick<ComparedComponent, "samples" | "elements">
): Promise<JSHandle<ReadonlyArray<FoundElement>>> {
  return html.evaluateHandle(
    (root, [names, places]) =>
      names.flatMap((sample) => {
        const cell = root.querySelector(`[data-sample="${sample}"]`)
        if (!cell) throw new Error(`There is no sample ${sample}.`)

        return places.map(({ element, selector, pseudoElement }) => ({
          sample,
          element,
          pseudoElement,
          found: cell.querySelector(selector),
        }))
      }),
    [samples, Object.entries(elements).map(takeApart)] as const
  )
}

/** Reads every CSS property of these elements. */
export async function readStyles(
  elements: JSHandle<ReadonlyArray<FoundElement>>,
  partStates: ReadonlyArray<PartInState>
): Promise<PageStyles> {
  const read = await elements.evaluate(
    (all, stateSelectors) => {
      // A new state starts transitions, and a popup that opens has an animation.
      // Both would show values in between. More than once: when an element gets
      // its final colour, an element inside it that inherits the colour can start
      // a transition of its own.
      let running = document.getAnimations()
      while (running.length > 0) {
        for (const animation of running) animation.cancel()
        running = document.getAnimations()
      }

      // Without the CSS variables that Tailwind declares with @property. They
      // only matter through the properties that use them. Those of an animation
      // are the exception: only its keyframes use them.
      // Sorted, because the two pages are compared line by line, and the order of
      // the variables depends on how many others a page has.
      const properties = [...getComputedStyle(document.documentElement)]
        .filter(
          (property) =>
            !property.startsWith("--") || /^--tw-(enter|exit)-/.test(property)
        )
        .sort()
      // Not with matches(): that does not know a state that the test forces.
      const inState = stateSelectors.map(
        (selector) => new Set(document.querySelectorAll(selector))
      )
      return {
        properties,
        elements: all.map(({ sample, element, pseudoElement, found }) => {
          const style = found && getComputedStyle(found, pseudoElement)
          if (style?.length === 0) {
            throw new Error(`The browser does not know ${pseudoElement}.`)
          }
          // Without content, ::before and ::after are not there.
          const isThere =
            !/^::(before|after)$/.test(pseudoElement ?? "") ||
            !/^(none|normal)$/.test(style?.content ?? "")
          const values =
            style && isThere
              ? properties.map((property) => style.getPropertyValue(property))
              : null
          // A pseudo-element has no rules of its own.
          const itself = pseudoElement ? null : found
          return {
            sample,
            element,
            rules: itself?.getAttribute("class") ?? "",
            states: inState.flatMap((inIt, index) =>
              itself && inIt.has(itself) ? index : []
            ),
            // One text, because Playwright is slow at passing on many small
            // ones. CSS writes a line break in a value as "\a".
            values: values?.join("\n") ?? null,
          }
        }),
      }
    },
    partStates.map(({ selector }) => selector)
  )
  return {
    ...read,
    elements: read.elements.map(({ rules, states, values, ...rest }) => ({
      ...rest,
      rules: rules.split(/\s+/).filter(isRuleId),
      states: partStates.filter((_, index) => states.includes(index)),
      values: values === null ? null : values.split("\n"),
    })),
  }
}

/** `input::placeholder` is the pseudo-element `::placeholder` of `input`. */
function takeApart([element, selector]: readonly [string, string]) {
  const [ofElement = "", pseudoElement] = selector.split(/(?=::)/)
  return { element, selector: ofElement, pseudoElement }
}

function isRuleId(name: string): name is RuleId {
  return name.startsWith("cn-")
}
