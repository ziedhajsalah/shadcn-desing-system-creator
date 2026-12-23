import type { Page } from "@playwright/test"
import { choose, chooseColor } from "../support/controls"
import { panelField } from "../support/editor"

/** An example, and a selector for the element in it if it is not the example itself. */
type Place = readonly [sample: string, element?: string]

/** One change with a control, and where the preview shows it. */
export interface RuleEdit {
  /** The name in the panel. */
  readonly part: string
  /** A state, or a size for a card. The default one if it is left out. */
  readonly state?: string
  readonly change: (page: Page) => Promise<void>
  readonly shownIn: Place
  /** An element of the same kind that has to stay as it is. */
  readonly notIn?: Place
  readonly css: Readonly<Record<string, string | RegExp>>
}

/** What a search for "delet" finds. */
export const RED = "oklch(0.577 0.245 27.325)"

export const HEIGHT = "Height in pixels"

export const type = (field: string, text: string) => async (page: Page) => {
  await panelField(page, field).fill(text)
  await panelField(page, field).press("Enter")
}

export const pick = (property: string, option: RegExp) => (page: Page) =>
  choose(page.getByRole("combobox", { name: property }), option)

export const red = (property: string) => (page: Page) =>
  chooseColor(page, property, "delet")
