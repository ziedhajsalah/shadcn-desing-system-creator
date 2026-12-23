import type { ElementHandle } from "@playwright/test"
import type { RuleId } from "@/domain/catalog"
import type { ComparedComponent } from "./component"

/** The computed styles of one element. */
export interface ElementStyles {
  readonly sample: string
  /** One of the names in `ComparedComponent.elements`. */
  readonly element: string
  /** The names of its rules. Only an element in the preview has them. */
  readonly rules: ReadonlyArray<RuleId>
  /** In the order of `PageStyles.properties`. Null if there is no such element. */
  readonly values: ReadonlyArray<string> | null
}

export interface PageStyles {
  readonly properties: ReadonlyArray<string>
  readonly elements: ReadonlyArray<ElementStyles>
}

/** Reads every CSS property of every sample in the document. */
export async function readStyles(
  html: ElementHandle<Element>,
  { samples, elements }: Pick<ComparedComponent, "samples" | "elements">
): Promise<PageStyles> {
  const read = await html.evaluate(
    (root, [names, places]) => {
      const page = root.ownerDocument

      // A new state starts transitions, and a popup that opens has an animation.
      // Both would show values in between. More than once: when an element gets
      // its final colour, an element inside it that inherits the colour can start
      // a transition of its own.
      let running = page.getAnimations()
      while (running.length > 0) {
        for (const animation of running) animation.cancel()
        running = page.getAnimations()
      }

      // Without the CSS variables that Tailwind declares with @property. They
      // only matter through the properties that use them.
      const properties = [...getComputedStyle(root)].filter(
        (property) => !property.startsWith("--")
      )
      return {
        properties,
        elements: names.flatMap((sample) => {
          const cell = root.querySelector(`[data-sample="${sample}"]`)
          if (!cell) throw new Error(`There is no sample ${sample}.`)

          return places.map(({ element, selector, pseudoElement }) => {
            const found = cell.querySelector(selector)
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
            return {
              sample,
              element,
              rules: pseudoElement ? "" : (found?.getAttribute("class") ?? ""),
              // One text, because Playwright is slow at passing on many small
              // ones. CSS writes a line break in a value as "\a".
              values: values?.join("\n") ?? null,
            }
          })
        }),
      }
    },
    [samples, Object.entries(elements).map(takeApart)] as const
  )
  return {
    ...read,
    elements: read.elements.map(({ rules, values, ...rest }) => ({
      ...rest,
      rules: rules.split(/\s+/).filter(isRuleId),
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
