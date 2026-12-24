import type { ElementHandle } from "@playwright/test"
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

/** Reads the styles of the same elements again and again. */
export interface StyleReader {
  /** Every CSS property of each element, as it is now. */
  readonly read: () => Promise<PageStyles>
  readonly close: () => Promise<void>
}

/**
 * Finds the elements once, for every read. Later, a selector such as
 * `[data-selected]` could find another element, or none.
 */
export async function openStyleReader(
  html: ElementHandle<Element>,
  { samples, elements }: Pick<ComparedComponent, "samples" | "elements">,
  partStates: ReadonlyArray<PartInState>
): Promise<StyleReader> {
  const places = Object.entries(elements).map(takeApart)
  const names = samples.flatMap((sample) =>
    places.map(({ element }) => ({ sample, element }))
  )
  const page = await html.evaluateHandle(findOnPage, [samples, places] as const)
  const properties = await page.evaluate((all) => all.properties)
  const selectors = partStates.map(({ selector }) => selector)
  /** What the page has sent so far. It only sends what is new since then. */
  const known = names.map((): ReadonlyArray<string> => [])

  return {
    read: async () => {
      const read = await page.evaluate(readOnPage, selectors)
      return {
        properties,
        elements: read.map(({ rules, states, news }, index) => {
          if (news !== null) known[index] = addNews(known[index], news)
          return {
            ...names[index]!,
            rules: rules.split(/\s+/).filter(isRuleId),
            states: partStates.filter((_, place) => states.includes(place)),
            values: news === null ? null : known[index]!,
          }
        }),
      }
    },
    close: () => page.dispose(),
  }
}

type Place = ReturnType<typeof takeApart>

/** `input::placeholder` is the pseudo-element `::placeholder` of `input`. */
function takeApart([element, selector]: readonly [string, string]) {
  const [ofElement = "", pseudoElement] = selector.split(/(?=::)/)
  return { element, selector: ofElement, pseudoElement }
}

/** The page writes each value as its place in the list, a space and the value. */
function addNews(
  known: ReadonlyArray<string> = [],
  news: string
): ReadonlyArray<string> {
  if (news === "") return known
  const values = [...known]
  for (const line of news.split("\n")) {
    const space = line.indexOf(" ")
    values[Number(line.slice(0, space))] = line.slice(space + 1)
  }
  return values
}

function isRuleId(name: string): name is RuleId {
  return name.startsWith("cn-")
}

/** Runs in the browser. */
function findOnPage(
  root: Element,
  [samples, places]: readonly [ReadonlyArray<string>, ReadonlyArray<Place>]
) {
  return {
    // Without the CSS variables that Tailwind declares with @property. They only
    // matter through the properties that use them. Those of an animation are the
    // exception: only its keyframes use them.
    // Sorted, because the two pages are compared line by line, and the order of
    // the variables depends on how many others a page has.
    properties: [...getComputedStyle(root)]
      .filter(
        (property) =>
          !property.startsWith("--") || /^--tw-(enter|exit)-/.test(property)
      )
      .sort(),
    elements: samples.flatMap((sample) => {
      const cell = root.querySelector(`[data-sample="${sample}"]`)
      if (!cell) throw new Error(`There is no sample ${sample}.`)

      return places.map(({ selector, pseudoElement }) => ({
        pseudoElement,
        found: cell.querySelector(selector),
        sent: [] as Array<string>,
      }))
    }),
  }
}

/** Runs in the browser. */
function readOnPage(
  { properties, elements }: ReturnType<typeof findOnPage>,
  stateSelectors: ReadonlyArray<string>
) {
  // A new state starts transitions, and a popup that opens has an animation. Both
  // would show values in between. More than once: when an element gets its final
  // colour, an element inside it that inherits the colour can start a transition
  // of its own.
  let running = document.getAnimations()
  while (running.length > 0) {
    for (const animation of running) animation.cancel()
    running = document.getAnimations()
  }

  // Not with matches(): that does not know a state that the test forces.
  const inState = stateSelectors.map(
    (selector) => new Set(document.querySelectorAll(selector))
  )
  return elements.map(({ pseudoElement, found, sent }) => {
    const style = found && getComputedStyle(found, pseudoElement)
    if (style?.length === 0) {
      throw new Error(`The browser does not know ${pseudoElement}.`)
    }
    // Without content, ::before and ::after are not there.
    const isThere =
      !/^::(before|after)$/.test(pseudoElement ?? "") ||
      !/^(none|normal)$/.test(style?.content ?? "")
    const news: Array<string> = []
    if (style && isThere) {
      properties.forEach((property, index) => {
        const value = style.getPropertyValue(property)
        if (value === sent[index]) return
        sent[index] = value
        news.push(`${index} ${value}`)
      })
    }
    // A pseudo-element has no rules of its own.
    const itself = pseudoElement ? null : found
    return {
      rules: itself?.getAttribute("class") ?? "",
      states: inState.flatMap((inIt, index) =>
        itself && inIt.has(itself) ? index : []
      ),
      // One text, because Playwright is slow at passing on many small ones. CSS
      // writes a line break in a value as "\a".
      news: style && isThere ? news.join("\n") : null,
    }
  })
}
