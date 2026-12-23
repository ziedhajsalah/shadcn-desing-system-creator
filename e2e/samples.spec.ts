import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import type { CatalogPart, StateId } from "@/domain/catalog"
import { statesOf } from "@/properties/states"
import { openEditor } from "./support/editor"

// In a browser and not in Vitest: without a page, a popup shows nothing at all.

/** An element in a sample that has rules. */
interface ShownElement {
  /** Such as "button/outline/lg". */
  readonly sample: string
  readonly classes: ReadonlyArray<string>
  readonly state: string
  readonly isOpenPopup: boolean
}

test("show every part and every state in the catalog", async ({ page }) => {
  await openEditor(page)
  const elements = await visibleElements(page)

  for (const component of currentCatalog.components) {
    const { id } = component
    const shown = elements.filter(({ sample }) => sample.startsWith(`${id}/`))
    const missing = component.parts.flatMap((part) => {
      const states = shown
        .filter(({ classes }) => classes.includes(part.ruleId))
        .map(({ state }) => stateOfPart(part, state))
      if (states.length === 0) return [part.ruleId]
      return statesToShow(part)
        .filter((state) => !states.includes(state))
        .map((state) => `${part.ruleId} (${state})`)
    })
    expect(missing).toEqual([])

    const states = new Set(shown.map(({ state }) => state))
    if (shown.some(({ isOpenPopup }) => isOpenPopup)) states.add("open")
    expect([...states].sort(), id).toEqual([...component.states].sort())
  }
})

test("each have a name of their own", async ({ page }) => {
  const { preview } = await openEditor(page)
  const names = await preview
    .locator("[data-sample]")
    .evaluateAll((found) => found.map((node) => node.dataset.sample ?? ""))

  expect(new Set(names).size).toBe(names.length)
  expect(new Set(names.map((name) => name.split("/")[0]))).toEqual(
    new Set(currentCatalog.components.map(({ id }) => id))
  )
})

/**
 * An element has the rules of its variant, its size and its base. Its states only
 * have to be there once, so not for each variant and size.
 */
function statesToShow({ ruleId, kind }: CatalogPart): ReadonlyArray<StateId> {
  const isInOthers = kind === "variant" || kind === "size"
  return isInOthers ? [] : statesOf(ruleId).map(({ id }) => id)
}

/**
 * A part can be inside one with more states, such as the tick of a checkbox that
 * is checked. In a state that it does not have, it looks as usual.
 */
function stateOfPart({ ruleId }: CatalogPart, state: string): string {
  return statesOf(ruleId).some(({ id }) => id === state) ? state : "default"
}

function visibleElements(page: Page): Promise<ReadonlyArray<ShownElement>> {
  return page
    .frameLocator(`iframe[title="Preview"]`)
    .locator(`[data-sample] [class*="cn-"]`)
    .evaluateAll((found) =>
      found
        .filter((node) => {
          const { width, height } = node.getBoundingClientRect()
          const isThere = node.checkVisibility({ opacityProperty: true })
          return isThere && width > 0 && height > 0
        })
        .map((node) => ({
          sample: node.closest<HTMLElement>("[data-sample]")?.dataset.sample,
          classes: [...node.classList],
          state:
            node.closest<HTMLElement>("[data-shown-state]")?.dataset.shownState,
          isOpenPopup: node.hasAttribute("data-open"),
        }))
        .map(({ sample = "", state = "default", ...rest }) => ({
          ...rest,
          sample,
          state,
        }))
    )
}
