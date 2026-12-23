import type { ElementHandle } from "@playwright/test"
import type { StateId } from "@/domain/catalog"
import { SHOWN_STATE } from "@/preview/page/samples/layout/shown-state"
import type { ComparedComponent } from "./component"

/** Only the attribute shows these, and only the preview has the CSS for it. */
const ONLY_IN_PREVIEW: ReadonlyArray<string> = ["hover", "focus"]

/**
 * Removes the attribute that makes a sample show a state, so that the sample is
 * the same on both pages. Returns the states that the samples are still in, because
 * they really are disabled, for example, or a popup that is held open.
 */
export async function takeShownStates(
  html: ElementHandle<Element>,
  { samples }: Pick<ComparedComponent, "samples">
): Promise<ReadonlyArray<StateId>> {
  const found = await html.evaluate(
    (root, [names, attribute]) =>
      names.flatMap((name) => {
        const inside = `[data-sample="${name}"] [${attribute}]`
        const shown = [...root.querySelectorAll(inside)].map((element) => {
          const state = element.getAttribute(attribute)
          element.removeAttribute(attribute)
          return state as StateId
        })
        // What Base UI calls a popup that is open.
        const popup = `[data-sample="${name}"] [data-open]`
        return root.querySelector(popup) ? [...shown, "open" as const] : shown
      }),
    [samples, SHOWN_STATE] as const
  )
  return [...new Set(found)].filter((id) => !ONLY_IN_PREVIEW.includes(id))
}
