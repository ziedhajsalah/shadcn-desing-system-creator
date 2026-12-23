import type { ElementHandle } from "@playwright/test"
import type { StateId } from "@/domain/catalog"
import { SHOWN_STATE } from "@/preview/page/samples/layout/shown-state"
import type { ComparedComponent } from "./component"

type Samples = Pick<ComparedComponent, "samples">

/**
 * Removes the attribute that makes a sample look hovered, for example. Only the
 * preview has the CSS for it, so without it the samples are the same on both pages.
 * What really is disabled, checked, invalid or open stays that.
 */
export async function hideShownStates(
  html: ElementHandle<Element>,
  { samples }: Samples
): Promise<void> {
  await html.evaluate(
    (root, [names, attribute]) => {
      for (const name of names) {
        const inside = `[data-sample="${name}"] [${attribute}]`
        for (const element of root.querySelectorAll(inside)) {
          element.removeAttribute(attribute)
        }
      }
    },
    [samples, SHOWN_STATE] as const
  )
}

/** The attributes that such a sample has, and what they are without the state. */
const WITHOUT: Readonly<
  Partial<Record<StateId, Readonly<Record<string, string | null>>>>
> = {
  disabled: { disabled: null, "data-disabled": null, "aria-disabled": null },
  invalid: { "aria-invalid": null, "data-invalid": null },
  open: { "aria-expanded": null, "data-popup-open": null },
  selected: {
    "aria-selected": null,
    "data-selected": null,
    "data-active": null,
    "aria-checked": null,
    "data-checked": null,
  },
  small: { "data-size": "default" },
}

/**
 * Takes a state away from the samples that are really in it, while `look` runs. So
 * a test can see what the state changes in them.
 */
export async function withoutState<T>(
  html: ElementHandle<Element>,
  { samples }: Samples,
  id: StateId,
  look: () => Promise<T>
): Promise<T> {
  const attributes = WITHOUT[id]
  if (!attributes)
    throw new Error(`The test cannot undo the state "${id}" yet.`)

  const changed = await html.evaluateHandle(
    (root, [names, values]) =>
      names.flatMap((sample) =>
        Object.entries(values).flatMap(([name, value]) =>
          [...root.querySelectorAll(`[data-sample="${sample}"] [${name}]`)].map(
            (element) => {
              const before = element.getAttribute(name) ?? ""
              if (value === null) element.removeAttribute(name)
              else element.setAttribute(name, value)
              return { element, name, before }
            }
          )
        )
      ),
    [samples, attributes] as const
  )
  const result = await look()
  await changed.evaluate((all) => {
    for (const { element, name, before } of all) {
      element.setAttribute(name, before)
    }
  })
  return result
}
