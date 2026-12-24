import { expect, test } from "@playwright/test"
import type { Locator } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { ruleEditsOf } from "./rule-edits"
import type { RuleEdit } from "./rule-edits/rule-edit"
import { choose } from "./support/controls"
import { openEditor } from "./support/editor"

type Css = RuleEdit["css"]

// Each test starts with the list of parts in the catalog. So together they show
// that every rule there can be edited, in every style.
for (const style of currentCatalog.styles) {
  const ruleEdits = ruleEditsOf(style)

  for (const { id, label, parts } of currentCatalog.components) {
    test(`a control changes every rule of ${label} in ${style.label}`, async ({
      page,
    }) => {
      const edits = ruleEdits[id] ?? []
      expect(edits.map(({ part }) => part).sort()).toEqual(
        parts.map((part) => part.label).sort()
      )
      // Fifteen rules take a while when other programs run too.
      test.slow()
      const { sample, selectPart } = await openEditor(
        page,
        createDesign(currentCatalog, style.id, "Test")
      )
      const states = page.getByRole("combobox", {
        name: id === "card" ? "Size" : "State",
        exact: true,
      })
      const find = ([name, selector]: RuleEdit["shownIn"]) =>
        selector ? sample(name).locator(selector).first() : sample(name)
      let selected = "Default"
      let undoLast = () => Promise.resolve()

      for (const edit of edits) {
        const { part, state = "Default", shownIn, notIn, otherwise } = edit
        await test.step(part, async () => {
          await selectPart(label, part)
          // The one of the part before stays.
          if (state !== selected) await choose(states, new RegExp(`^${state}`))
          selected = state

          const element = find(shownIn)
          const isLikeThat = await looksLike(element, edit.css)
          const { change, css } = isLikeThat && otherwise ? otherwise : edit
          await expectNotCss(element, css)
          const before = await readCss(element, Object.keys(css))
          await change(page)
          await expectCss(element, css)
          if (notIn) await expectNotCss(find(notIn), css)
          undoLast = async () => {
            await page.getByRole("button", { name: "Reset this part" }).click()
            await expectCss(element, before)
          }
        })
      }
      await test.step("reset the last part", () => undoLast())
    })
  }
}

async function expectCss(element: Locator, css: Css): Promise<void> {
  for (const [property, value] of await inPixels(element, css)) {
    await expect(element).toHaveCSS(property, value)
  }
}

async function expectNotCss(element: Locator, css: Css): Promise<void> {
  for (const [property, value] of await inPixels(element, css)) {
    await expect(element).not.toHaveCSS(property, value)
  }
}

async function looksLike(element: Locator, css: Css): Promise<boolean> {
  const now = await readCss(element, Object.keys(css))
  return Object.entries(css).every(([property, value]) => {
    const found = now[property] ?? ""
    return typeof value === "string" ? value === found : value.test(found)
  })
}

async function inPixels(element: Locator, css: Css) {
  const { "font-size": fontSize = "" } = await readCss(element, ["font-size"])
  return Object.entries(css).map(([property, value]) => {
    if (typeof value !== "string" || !/^[\d.]+em$/.test(value)) {
      return [property, value] as const
    }
    const pixels = parseFloat(value) * parseFloat(fontSize)
    // Rounded, because in JavaScript 0.15 * 12 is a little less than 1.8.
    return [property, `${Number(pixels.toFixed(4))}px`] as const
  })
}

function readCss(
  element: Locator,
  properties: ReadonlyArray<string>
): Promise<Record<string, string>> {
  return element.evaluate((node, names) => {
    const style = getComputedStyle(node)
    return Object.fromEntries(
      names.map((name) => [name, style.getPropertyValue(name)])
    )
  }, properties)
}
