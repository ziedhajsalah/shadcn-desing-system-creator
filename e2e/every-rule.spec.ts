import { expect, test } from "@playwright/test"
import type { Locator } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { RULE_EDITS } from "./rule-edits"
import type { RuleEdit } from "./rule-edits/rule-edit"
import { choose } from "./support/controls"
import { openEditor } from "./support/editor"

// Each test starts with the list of parts in the catalog. So together they show
// that every rule there can be edited.
for (const { id, label, parts } of currentCatalog.components) {
  test(`a control changes every rule of ${label}`, async ({ page }) => {
    const edits = RULE_EDITS[id] ?? []
    expect(edits.map(({ part }) => part).sort()).toEqual(
      parts.map((part) => part.label).sort()
    )
    // Fifteen rules take a while when other programs run too.
    test.slow()
    const { sample, selectPart } = await openEditor(page)
    const states = page.getByRole("combobox", {
      name: id === "card" ? "Size" : "State",
      exact: true,
    })
    const find = ([name, selector]: RuleEdit["shownIn"]) =>
      selector ? sample(name).locator(selector).first() : sample(name)
    let selected = "Default"

    for (const edit of edits) {
      const { part, state = "Default", change, shownIn, notIn, css } = edit
      await test.step(part, async () => {
        await selectPart(label, part)
        // The one of the part before stays.
        if (state !== selected) await choose(states, new RegExp(`^${state}`))
        selected = state

        await expectNotCss(find(shownIn), css)
        await change(page)
        for (const [property, value] of Object.entries(css)) {
          await expect(find(shownIn)).toHaveCSS(property, value)
        }
        if (notIn) await expectNotCss(find(notIn), css)
      })
    }
  })
}

async function expectNotCss(
  element: Locator,
  css: RuleEdit["css"]
): Promise<void> {
  for (const [property, value] of Object.entries(css)) {
    await expect(element).not.toHaveCSS(property, value)
  }
}
