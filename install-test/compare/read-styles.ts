import type { ElementHandle } from "@playwright/test"
import type { ComparedComponent } from "./component"

/** The computed styles of one element. */
export interface ElementStyles {
  readonly sample: string
  /** One of the names in `ComparedComponent.elements`. */
  readonly element: string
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
    (root, [names, selectors]) => {
      const page = root.ownerDocument
      const findTransitions = () =>
        page.getAnimations().filter((item) => item instanceof CSSTransition)

      // A new state starts transitions, which would show values in between. More
      // than once: when an element gets its final colour, an element inside it
      // that inherits the colour can start a transition of its own.
      let running = findTransitions()
      while (running.length > 0) {
        for (const transition of running) transition.cancel()
        running = findTransitions()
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

          return Object.entries(selectors).map(([element, selector]) => {
            const found = cell.querySelector(selector)
            const style = found && getComputedStyle(found)
            const values = style
              ? properties.map((property) => style.getPropertyValue(property))
              : null
            // One text, because Playwright is slow at passing on many small ones.
            // CSS writes a line break in a value as "\a".
            return { sample, element, values: values?.join("\n") ?? null }
          })
        }),
      }
    },
    [samples, elements] as const
  )
  return {
    ...read,
    elements: read.elements.map(({ values, ...rest }) => ({
      ...rest,
      values: values === null ? null : values.split("\n"),
    })),
  }
}
