import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { choose, chooseColor } from "./support/controls"
import { openEditor, panelField } from "./support/editor"

const RED = "oklch(0.577 0.245 27.325)"

/** One change with a control, and where the preview shows it. */
interface RuleEdit {
  readonly part: string
  /** A state, or a size for a card. The default one if it is left out. */
  readonly state?: string
  readonly change: (page: Page) => Promise<void>
  /** An example, and the element in it if it is not the example itself. */
  readonly shownIn: readonly [sample: string, slot?: string]
  readonly css: Readonly<Record<string, string | RegExp>>
}

const type = (field: string, text: string) => async (page: Page) => {
  await panelField(page, field).fill(text)
  await panelField(page, field).press("Enter")
}
const pick = (property: string, option: RegExp) => (page: Page) =>
  choose(page.getByRole("combobox", { name: property }), option)
const red = (property: string) => (page: Page) =>
  chooseColor(page, property, "delet")

const HEIGHT = "Height in pixels"

/** Every rule once, with a property that matters for it. */
const EDITS: Readonly<Record<string, ReadonlyArray<RuleEdit>>> = {
  button: [
    {
      part: "Base",
      state: "Disabled",
      change: type("Opacity in percent", "30"),
      shownIn: ["button/outline/default/disabled"],
      css: { opacity: "0.3" },
    },
    {
      part: "Variant default",
      change: red("Background"),
      shownIn: ["button/default/default"],
      css: { "background-color": RED },
    },
    {
      part: "Variant outline",
      change: red("Border colour"),
      shownIn: ["button/outline/default"],
      css: { "border-color": RED },
    },
    {
      part: "Variant secondary",
      change: red("Text colour"),
      shownIn: ["button/secondary/default"],
      css: { color: RED },
    },
    {
      part: "Variant ghost",
      state: "Hover",
      change: red("Background"),
      shownIn: ["button/ghost/default/hover"],
      css: { "background-color": RED },
    },
    {
      part: "Variant destructive",
      change: type("Background Opacity in percent", "60"),
      shownIn: ["button/destructive/default"],
      css: { "background-color": / 0\.6\)$/ },
    },
    {
      part: "Variant link",
      change: pick("Font weight", /^Bold/),
      shownIn: ["button/link/default"],
      css: { "font-weight": "700" },
    },
    {
      part: "Size default",
      change: type("Horizontal padding in pixels", "24"),
      shownIn: ["button/default/default"],
      css: { "padding-left": "24px", "padding-right": "24px" },
    },
    {
      part: "Size xs",
      change: pick("Corner radius", /^None/),
      shownIn: ["button/default/xs"],
      css: { "border-radius": "0px" },
    },
    {
      part: "Size sm",
      change: type("Font size in pixels", "11"),
      shownIn: ["button/default/sm"],
      css: { "font-size": "11px" },
    },
    {
      part: "Size lg",
      change: type(HEIGHT, "52"),
      shownIn: ["button/default/lg"],
      css: { height: "52px" },
    },
    {
      part: "Size icon",
      change: type(HEIGHT, "40"),
      shownIn: ["button/default/icon"],
      css: { height: "40px", width: "40px" },
    },
    {
      part: "Size icon xs",
      change: type(HEIGHT, "17"),
      shownIn: ["button/default/icon-xs"],
      css: { height: "17px", width: "17px" },
    },
    {
      part: "Size icon sm",
      change: pick("Corner radius", /^Small/),
      shownIn: ["button/default/icon-sm"],
      css: { "border-radius": "6px" },
    },
    {
      part: "Size icon lg",
      change: type(HEIGHT, "60"),
      shownIn: ["button/default/icon-lg"],
      css: { height: "60px", width: "60px" },
    },
  ],

  input: [
    {
      part: "Base",
      state: "Focus",
      change: type("Ring width in pixels", "6"),
      shownIn: ["input/text/focus"],
      css: { "box-shadow": / 0px 0px 0px 6px/ },
    },
  ],

  card: [
    {
      part: "Base",
      state: "Small",
      change: type("Spacing in pixels", "9"),
      shownIn: ["card/sm"],
      css: { "padding-top": "9px", "row-gap": "9px" },
    },
    {
      part: "Header",
      change: type("Gap in pixels", "13"),
      shownIn: ["card/default", "card-header"],
      css: { "row-gap": "13px" },
    },
    {
      part: "Title",
      change: type("Font size in pixels", "22"),
      shownIn: ["card/default", "card-title"],
      css: { "font-size": "22px" },
    },
    {
      part: "Description",
      change: red("Text colour"),
      shownIn: ["card/default", "card-description"],
      css: { color: RED },
    },
    {
      part: "Content",
      change: type("Horizontal padding in pixels", "3"),
      shownIn: ["card/default", "card-content"],
      css: { "padding-left": "3px" },
    },
    {
      part: "Footer",
      change: red("Border colour"),
      shownIn: ["card/default", "card-footer"],
      css: { "border-top-color": RED },
    },
  ],

  badge: [
    {
      part: "Base",
      change: pick("Corner radius", /^None/),
      shownIn: ["badge/outline/default"],
      css: { "border-radius": "0px" },
    },
    {
      part: "Variant default",
      change: red("Background"),
      shownIn: ["badge/default/default"],
      css: { "background-color": RED },
    },
    {
      part: "Variant secondary",
      change: red("Text colour"),
      shownIn: ["badge/secondary/default"],
      css: { color: RED },
    },
    {
      part: "Variant destructive",
      change: type("Opacity in percent", "70"),
      shownIn: ["badge/destructive/default"],
      css: { opacity: "0.7" },
    },
    {
      part: "Variant outline",
      change: red("Border colour"),
      shownIn: ["badge/outline/default"],
      css: { "border-color": RED },
    },
    {
      part: "Variant ghost",
      state: "Hover",
      change: red("Background"),
      shownIn: ["badge/ghost/hover"],
      css: { "background-color": RED },
    },
    {
      part: "Variant link",
      change: type("Letter spacing in percent", "10"),
      shownIn: ["badge/link/default"],
      css: { "letter-spacing": "1.2px" },
    },
  ],
}

for (const [id, edits] of Object.entries(EDITS)) {
  const component = currentCatalog.components.find((one) => one.id === id)
  const label = component?.label ?? id

  test(`a control changes every rule of ${label}`, async ({ page }) => {
    expect(edits.map(({ part }) => part).sort()).toEqual(
      component?.parts.map((part) => part.label).sort()
    )
    // Fifteen rules take a while when other programs run too.
    test.slow()
    const { sample, selectPart } = await openEditor(page)
    let selected = "Default"
    const states = page.getByRole("combobox", {
      name: id === "card" ? "Size" : "State",
      exact: true,
    })

    for (const { part, state = "Default", change, shownIn, css } of edits) {
      await test.step(part, async () => {
        await selectPart(label, part)
        // The one of the part before stays.
        if (state !== selected) await choose(states, new RegExp(`^${state}`))
        selected = state

        const [name, slot] = shownIn
        const example = sample(name)
        const element = slot
          ? example.locator(`[data-slot=${slot}]`)
          : example.first()
        for (const [property, value] of Object.entries(css)) {
          await expect(element).not.toHaveCSS(property, value)
        }
        await change(page)
        for (const [property, value] of Object.entries(css)) {
          await expect(element).toHaveCSS(property, value)
        }
      })
    }
  })
}
