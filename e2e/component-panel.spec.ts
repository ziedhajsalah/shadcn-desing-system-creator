import { expect, test } from "@playwright/test"
import type { FrameLocator, Locator, Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { choose, chooseColor, selectState } from "./support/controls"
import {
  closeList,
  openEditor,
  openEditorAt,
  openOtherClasses,
  panelField,
} from "./support/editor"
import { watchRenders } from "./support/rendered-components"
import { reload, storedTexts } from "./support/saved-designs"

const unedited = createDesign(currentCatalog, "nova", "Test")

test.describe("each control changes the preview and the class list", () => {
  test("size", async ({ page }) => {
    const { sample, selectPart } = await openEditor(page)
    const button = sample("button/default/default")
    await selectPart("Button", "Size default")

    await type(panelField(page, "Height in pixels"), "44")
    await expect(button).toHaveCSS("height", "44px")
    await type(panelField(page, "Horizontal padding in pixels"), "1.5rem")
    await expect(button).toHaveCSS("padding", "0px 24px")
    await type(panelField(page, "Vertical padding in pixels"), "3px")
    await expect(button).toHaveCSS("padding", "3px 24px")
    await type(panelField(page, "Gap in pixels"), "7")
    await expect(button).toHaveCSS("gap", "7px")

    await expectClasses(page, "cn-button-size-default", (classes) =>
      expect(classes).toEqual(
        expect.arrayContaining(["h-11", "px-6", "py-0.75", "gap-1.75"])
      )
    )
  })

  test("shape", async ({ page }) => {
    const { sample, selectPart } = await openEditor(page)
    const button = sample("button/default/default")
    await selectPart("Button", "Size default")
    const radius = page.getByRole("combobox", { name: "Corner radius" })

    await choose(radius, /^2× extra large/)
    await expect(button).toHaveCSS("border-radius", "18px")
    // Starts at the size that the button has.
    await choose(radius, "Other size")
    await expect(panelField(page, "Corner radius in pixels")).toHaveValue("18")
    await type(panelField(page, "Corner radius in pixels"), "5")
    await expect(button).toHaveCSS("border-radius", "5px")
    await type(panelField(page, "Border width in pixels"), "3")
    await expect(button).toHaveCSS("border-width", "3px")

    await expectClasses(page, "cn-button-size-default", (classes) =>
      expect(classes).toEqual(
        expect.arrayContaining(["rounded-[5px]", "border-3"])
      )
    )
  })

  test("colour", async ({ page }) => {
    const { sample, selectPart } = await openEditor(page)
    const button = sample("button/default/default")
    await selectPart("Button", "Variant default")

    await chooseColor(page, "Background", "delet")
    await expect(button).toHaveCSS(
      "background-color",
      "oklch(0.577 0.245 27.325)"
    )
    await type(panelField(page, "Background Opacity in percent"), "50")
    await expect(button).toHaveCSS("background-color", /0\.5\)$/)
    // Another colour keeps the opacity.
    await chooseColor(page, "Background", "black")
    await expect(button).toHaveCSS("background-color", /^oklab\(0 .*0\.5\)$/)
    await chooseColor(page, "Text colour", "chart 1")
    await chooseColor(page, "Border colour", "no colour")

    await expectClasses(page, "cn-button-variant-default", (classes) =>
      expect(classes).toEqual(
        expect.arrayContaining([
          "bg-black/50",
          "text-chart-1",
          "border-transparent",
        ])
      )
    )
  })

  test("type", async ({ page }) => {
    const { sample, selectPart } = await openEditor(page)
    const button = sample("button/default/default")
    await selectPart("Button", "Size default")

    await type(panelField(page, "Font size in pixels"), "18")
    await expect(button).toHaveCSS("font-size", "18px")
    await choose(page.getByRole("combobox", { name: "Font weight" }), /^Bold/)
    await expect(button).toHaveCSS("font-weight", "700")
    await type(panelField(page, "Letter spacing in percent"), "10")
    await expect(button).toHaveCSS("letter-spacing", "1.8px")

    await expectClasses(page, "cn-button-size-default", (classes) =>
      expect(classes).toEqual(
        expect.arrayContaining(["text-lg", "font-bold", "tracking-widest"])
      )
    )
  })

  test("effects", async ({ page }) => {
    const { sample, selectPart } = await openEditor(page)
    const button = sample("button/default/default")
    await selectPart("Button", "Variant default")

    await choose(page.getByRole("combobox", { name: "Shadow" }), /^Large/)
    await type(panelField(page, "Ring width in pixels"), "4")
    await chooseColor(page, "Ring colour", "delet")
    await expect(button).toHaveCSS(
      "box-shadow",
      /oklch\(0\.577 0\.245 27\.325\) 0px 0px 0px 4px.* 0px 10px 15px -3px/
    )

    await expectClasses(page, "cn-button-variant-default", (classes) =>
      expect(classes).toEqual(
        expect.arrayContaining(["shadow-lg", "ring-4", "ring-destructive"])
      )
    )
  })
})

for (const { id, label } of currentCatalog.styles) {
  test(`the controls show the sizes that ${label} starts with`, async ({
    page,
  }) => {
    const { sample, selectPart } = await openEditor(
      page,
      createDesign(currentCatalog, id, "Test")
    )
    for (const { component, part, element, fields } of [
      {
        component: "Button",
        part: "Size default",
        element: sample("button/default/default"),
        fields: {
          "Height in pixels": "height",
          "Horizontal padding in pixels": "padding-left",
          "Gap in pixels": "column-gap",
        },
      },
      {
        component: "Input",
        part: "Base",
        element: sample("input/text/default"),
        fields: {
          "Height in pixels": "height",
          "Horizontal padding in pixels": "padding-left",
        },
      },
      {
        component: "Card",
        part: "Base",
        element: sample("card/default"),
        fields: { "Spacing in pixels": "row-gap" },
      },
      {
        component: "Tabs",
        part: "List",
        element: sample("tabs/default/horizontal").getByRole("tablist"),
        fields: { "Height in pixels": "height" },
      },
    ]) {
      await selectPart(component, part)
      for (const [field, property] of Object.entries(fields)) {
        const pixels = await element.evaluate(
          (node, name) => getComputedStyle(node).getPropertyValue(name),
          property
        )
        const value = pixels.replace(/px$/, "")
        await expect(panelField(page, field), component).toHaveValue(value)
      }
    }
  })
}

test("a slider changes the value while it moves, in one undo step", async ({
  page,
}) => {
  const { sample, selectPart } = await openEditor(page)
  const button = sample("button/default/lg")
  await selectPart("Button", "Size lg")
  const field = panelField(page, "Height in pixels")
  const box = await page.getByRole("slider", { name: "Height" }).boundingBox()
  if (!box) throw new Error("There is no slider.")
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]

  await page.mouse.move(x, y)
  await page.mouse.down()
  await page.mouse.move(x + 8, y, { steps: 4 })
  await expect(field).not.toHaveValue("36")
  const during = await field.inputValue()
  await expect(button).toHaveCSS("height", `${during}px`)
  await page.mouse.move(x + 15, y, { steps: 4 })
  await page.mouse.up()
  await expect(field).not.toHaveValue(during)

  await undo(page).click()
  await expect(field).toHaveValue("36")
  await expect(button).toHaveCSS("height", "36px")
  await expect(undo(page)).toHaveAttribute("aria-disabled", "true")
})

test("typing is one undo step, and nonsense is refused", async ({ page }) => {
  const { sample, selectPart } = await openEditor(page)
  const button = sample("button/default/lg")
  await selectPart("Button", "Size lg")
  const field = panelField(page, "Height in pixels")

  await field.selectText()
  await page.keyboard.type("48px")
  // Nothing changes on the way: 4 pixels is no height.
  await expect(button).toHaveCSS("height", "36px")
  await page.keyboard.press("Enter")
  await expect(button).toHaveCSS("height", "48px")
  await expect(field).toHaveValue("48")

  await type(field, "tall")
  await expect(field).toHaveAttribute("aria-invalid", "true")
  await expect(page.locator("#inspector").getByRole("alert")).toHaveText(
    "Use a number, such as 44 or 1.5rem."
  )
  await expect(button).toHaveCSS("height", "48px")
  await field.press("Escape")
  await expect(field).toHaveValue("48")

  await undo(page).click()
  await expect(field).toHaveValue("36")
  await expect(undo(page)).toHaveAttribute("aria-disabled", "true")
})

test("a state has values of its own, and shows the default ones", async ({
  page,
}) => {
  const { sample, selectPart } = await openEditor(page)
  await selectPart("Button", "Variant outline")
  await selectState(page, "Hover")
  const border = page.getByRole("combobox", { name: /^Border colour/ }).first()
  await expect(border).toHaveAccessibleName("Border colour Borders")
  await expect(border).toHaveAccessibleDescription(/default/i)

  await chooseColor(page, "Background", "delet")
  await expect(sample("button/outline/default/hover")).toHaveCSS(
    "background-color",
    "oklch(0.577 0.245 27.325)"
  )
  await expect(sample("button/outline/default/default")).toHaveCSS(
    "background-color",
    "oklch(1 0 0)"
  )

  // The list marks where the change is.
  await page.getByRole("combobox", { name: "State" }).click()
  await expect(
    page.getByRole("option").filter({ hasText: "changed" })
  ).toHaveText("Hoverchanged")
})

test("dark mode has a line of its own where it differs", async ({ page }) => {
  const { sample, selectPart, setColorScheme } = await openEditor(page)
  const button = sample("button/outline/default")
  await selectPart("Button", "Variant outline")
  const dark = page.getByRole("combobox", { name: /^Background in Dark mode/ })
  await expect(
    page.getByRole("combobox", { name: /^Text colour in Dark mode/ })
  ).toHaveCount(0)

  await choose(dark, "Errors and deleting", "delet")
  await expect(button).toHaveCSS("background-color", "oklch(1 0 0)")
  await page
    .getByRole("group", { name: "Preview this part in" })
    .getByRole("button", { name: "Dark" })
    .click()
  await expect(button).toHaveCSS("background-color", /^oklab\(0\.704.*0\.3\)$/)
  await expectClasses(page, "cn-button-variant-outline", (classes) =>
    expect(classes).toEqual(
      expect.arrayContaining(["bg-background", "dark:bg-destructive/30"])
    )
  )

  // Without a value, the line stays with the way back in it.
  await setColorScheme("light")
  await page
    .getByRole("button", { name: "Reset Background in dark mode" })
    .click()
  await page
    .getByRole("button", { name: "Remove Background in dark mode" })
    .click()
  await expect(dark).toHaveAccessibleDescription(/light/i)
  await page
    .getByRole("button", { name: "Reset Background in dark mode" })
    .click()
  await expect(dark).toHaveAccessibleName(/Field borders$/)
})

test.describe("the button of a row", () => {
  test("removes a value, then brings it back, and keeps the focus", async ({
    page,
  }) => {
    const { sample, selectPart } = await openEditor(page)
    const button = sample("button/default/lg")
    await selectPart("Button", "Size lg")
    const field = panelField(page, "Height in pixels")
    const reset = page.getByRole("button", { name: "Reset Height" })

    await page.getByRole("button", { name: "Remove Height" }).click()
    await expect(field).toHaveValue("")
    await expect(page.getByRole("slider", { name: "Height" })).toHaveCount(0)
    await expect(button).not.toHaveCSS("height", "36px")
    await expect(reset).toBeFocused()

    await page.keyboard.press("Enter")
    await expect(field).toHaveValue("36")
    await expect(
      page.getByRole("button", { name: "Remove Height" })
    ).toBeFocused()
    // As it was, letter by letter: nothing is marked as changed.
    await expect(
      page.getByRole("button", { name: "Reset this part" })
    ).toHaveAttribute("aria-disabled", "true")
  })

  test("gives the focus to the control when it goes", async ({ page }) => {
    const { selectPart } = await openEditor(page)
    await selectPart("Button", "Size lg")
    const field = panelField(page, "Vertical padding in pixels")
    await type(field, "8")

    await page.getByRole("button", { name: "Reset Vertical padding" }).click()

    await expect(field).toHaveValue("")
    await expect(field).toBeFocused()
  })
})

test("a value that no control shows can be replaced", async ({ page }) => {
  const { sample, selectPart } = await openEditor(page)
  await selectPart("Button", "Variant secondary")
  await selectState(page, "Hover")
  const background = page.getByRole("combobox", { name: /^Background/ })
  const custom = page.locator("#inspector code", { hasText: "bg-[color-mix(" })
  await expect(custom).toBeVisible()
  await expect(background).toHaveAccessibleDescription(/bg-\[color-mix\(/)

  await chooseColor(page, "Background", "delet")
  await expect(sample("button/secondary/default/hover")).toHaveCSS(
    "background-color",
    "oklch(0.577 0.245 27.325)"
  )
  await expect(custom).toHaveCount(0)

  await page.getByRole("button", { name: "Reset Background" }).click()
  await expect(custom).toBeVisible()
})

test("a square part stays square, unless it gets a width", async ({ page }) => {
  const { sample, selectPart } = await openEditor(page)
  const button = sample("button/default/icon")
  await selectPart("Button", "Size icon")
  const field = panelField(page, "Height in pixels")
  const note = page.locator("#inspector").getByText(/^The width follows/)
  await expect(note).toBeVisible()

  await type(field, "48")
  await expect(button).toHaveCSS("height", "48px")
  await expect(button).toHaveCSS("width", "48px")
  await selectState(page, "Hover")
  await expect(note).toBeVisible()
  await choose(page.getByRole("combobox", { name: "State" }), /^Default/)

  const others = await openOtherClasses(page)
  await others.fill("w-20")
  await expect(button).toHaveCSS("width", "80px")
  await expect(note).toHaveCount(0)
  await type(field, "24")
  await expect(button).toHaveCSS("height", "24px")
  await expect(button).toHaveCSS("width", "80px")

  await page.getByRole("button", { name: "Reset Height" }).click()
  await expectRules(page, { "cn-button-size-icon": "size-8 w-20" })
})

test("a corner radius can have a limit, until another is chosen", async ({
  page,
}) => {
  const { sample, selectPart } = await openEditor(page)
  const button = sample("button/default/xs")
  await selectPart("Button", "Size xs")
  const radius = page.getByRole("combobox", { name: "Corner radius" })
  const limit = page.locator("#inspector").getByText("At most 10 px")
  await expect(radius).toContainText("Medium")
  await expect(radius).toHaveAccessibleDescription(/At most 10 px/)

  await radius.click()
  await expect(page.getByRole("option", { selected: true })).toHaveText(
    "Medium, at most 10 px"
  )
  await page.getByRole("option", { name: "Medium 8 px" }).click()
  await expect(limit).toHaveCount(0)
  await expect(radius).toContainText("Medium")
  await expectClasses(page, "cn-button-size-xs", (classes) =>
    expect(classes).toContain("rounded-md")
  )
  await choose(radius, /^Full/)
  await expect(button).not.toHaveCSS("border-radius", "8px")

  await page.getByRole("button", { name: "Reset Corner radius" }).click()
  await expect(limit).toBeVisible()
  await expectRules(page, {})
})

test("an opacity starts at 100 percent", async ({ page }) => {
  const { sample, selectPart } = await openEditor(page)
  await selectPart("Badge", "Variant default")
  const field = panelField(page, "Opacity in percent")

  await field.press("ArrowDown")
  await expect(field).toHaveValue("99")
  await expect(sample("badge/default/default")).toHaveCSS("opacity", "0.99")
  await type(field, "0.5em")
  await expect(page.locator("#inspector").getByRole("alert")).toHaveText(
    "Use a number, such as 50 or 50%."
  )
})

test("the base says where its value does not show", async ({ page }) => {
  const { sample, selectPart } = await openEditor(page)
  const panel = page.locator("#inspector")
  const corners = panel.getByText(
    "Sizes xs, sm, icon xs and icon sm set their own."
  )
  await selectPart("Button", "Base")
  await expect(corners).toBeVisible()
  await page.getByRole("button", { name: "Remove Corner radius" }).click()
  await expect(corners).toHaveCount(0)

  // Otherwise it looks as if this field does not work.
  await expect(panel.getByText("Each size sets its own.")).toBeVisible()
  await type(panelField(page, "Height in pixels"), "44")
  await expect(sample("button/default/default")).toHaveCSS("height", "32px")

  await selectPart("Tabs", "List")
  await expect(panel.getByText("Each variant sets its own.")).toBeVisible()
})

test.describe("the spacing of a card", () => {
  test("changes every part that follows it", async ({ page }) => {
    const { preview, sample, selectPart } = await openEditor(page)
    const panel = page.locator("#inspector")
    const spacing = panelField(page, "Spacing in pixels")
    const content = preview.locator("[data-slot=card-content]").first()
    await selectPart("Card", "Content")
    await expect(spacing).toHaveCount(0)
    const padding = panelField(page, "Horizontal padding in pixels")
    await expect(padding).toHaveAttribute("placeholder", "16")
    await expect(padding).toHaveAccessibleDescription(/^Follows the spacing/)

    await panel.getByRole("button", { name: "Go to Spacing" }).click()
    await expect(page.getByRole("combobox", { name: "Part" })).toContainText(
      "Base"
    )
    await expect(panel).toBeFocused()
    await type(spacing, "24")
    await expect(sample("card/default")).toHaveCSS("padding-top", "24px")
    await expect(sample("card/default")).toHaveCSS("gap", "24px")
    await expect(content).toHaveCSS("padding-left", "24px")
    await expect(
      panelField(page, "Vertical padding in pixels")
    ).toHaveAttribute("placeholder", "24")
    // The small card has a spacing of its own.
    await expect(sample("card/sm")).toHaveCSS("padding-top", "12px")

    // A removed one leaves the row with the way back.
    await page.getByRole("button", { name: "Reset Spacing" }).click()
    await page.getByRole("button", { name: "Remove Spacing" }).click()
    await expect(sample("card/default")).toHaveCSS("padding-top", "0px")
    await page.getByRole("button", { name: "Reset Spacing" }).click()
    await expect(sample("card/default")).toHaveCSS("padding-top", "16px")
    await expectRules(page, {})
  })

  test("has a value of its own for a small card", async ({ page }) => {
    const { preview, sample, selectPart } = await openEditor(page)
    const size = page.getByRole("combobox", { name: "Size", exact: true })
    await selectPart("Card", "Base")
    await expect(size).toContainText("Default")

    // The part and the size come from the card that is clicked.
    await sample("card/sm").getByText("Content").click()
    await expect(size).toContainText("Small (sm)")
    await expect(
      panelField(page, "Horizontal padding in pixels")
    ).toHaveAttribute("placeholder", "12")
    await page.getByRole("button", { name: "Go to Spacing" }).click()
    await expect(size).toContainText("Small (sm)")
    await type(panelField(page, "Spacing in pixels"), "6")
    await expect(sample("card/sm")).toHaveCSS("padding-top", "6px")
    await expect(sample("card/default")).toHaveCSS("padding-top", "16px")

    await selectPart("Card", "Title")
    await type(panelField(page, "Font size in pixels"), "11")
    const titles = preview.locator("[data-slot=card-title]")
    await expect(titles.nth(1)).toHaveCSS("font-size", "11px")
    await expect(titles.first()).toHaveCSS("font-size", "16px")

    await sample("card/default").getByText("Content").click()
    await expect(size).toContainText("Default")
  })
})

test("only the panel scrolls, not the page", async ({ page }) => {
  await openEditorAt(page, "Card")
  await page.getByRole("button", { name: "Reset this part" }).focus()

  expect(
    await page.evaluate(() => [
      document.documentElement.scrollHeight - window.innerHeight,
      window.scrollY,
    ])
  ).toEqual([0, 0])
})

test.describe("other classes", () => {
  test("typing does not touch what the controls show", async ({ page }) => {
    const { sample, selectPart } = await openEditor(page)
    const button = sample("button/default/lg")
    await selectPart("Button", "Size lg")
    const others = await openOtherClasses(page)
    const height = panelField(page, "Height in pixels")

    await others.press("Control+End")
    await others.pressSequentially(" underline h-1")
    await expect(button).toHaveCSS("height", "4px")
    await expect(height).toHaveValue("4")
    // On the way to h-11, so the old height is not lost.
    await others.press("Backspace")
    await others.press("Backspace")
    await others.press("Backspace")
    await expect(height).toHaveValue("36")
    await others.pressSequentially("h-11")
    await expect(button).toHaveCSS("height", "44px")
    await expect(button).toHaveCSS("text-decoration-line", "underline")

    // A class with a control moves there, once the field is left.
    await others.blur()
    await expect(others).toHaveValue(/underline$/)
    await expect(height).toHaveValue("44")
    await undo(page).click()
    await expect(height).toHaveValue("36")
    await expect(others).not.toHaveValue(/underline/)
  })

  test("a problem opens the field and is explained there", async ({ page }) => {
    const { sample, select, selectPart } = await openEditor(page)
    const button = sample("button/default/lg")
    await selectPart("Button", "Size lg")
    await type(panelField(page, "Height in pixels"), "56")
    const others = await openOtherClasses(page)
    await others.fill("rounded-hug")

    await expect(others).toHaveAttribute("aria-invalid", "true")
    await expect(others).toHaveAccessibleDescription(
      `Tailwind does not know the class "rounded-hug".`
    )
    await expect(button).toHaveCSS("height", "56px")

    await select("Card")
    await expect(others).toHaveCount(0)
    await page.getByRole("button", { name: "Go to Size lg" }).click()
    await expect(others).toHaveValue("rounded-hug")
    await expect(others).toHaveAttribute("aria-invalid", "true")

    await others.fill("italic")
    await expect(others).toHaveAttribute("aria-invalid", "false")
    await expect(button).toHaveCSS("font-style", "italic")
  })
})

test.describe("a class that a design cannot contain", () => {
  const URL_PROBLEM =
    /"bg-\[url\(\/a\.png\)\]" uses "url\(\)"\. .+ This class is not in the design\./

  test("stays in the field, and out of the design", async ({ page }) => {
    const { sample, selectPart } = await openEditor(page)
    const button = sample("button/default/lg")
    await selectPart("Button", "Size lg")
    const others = await openOtherClasses(page)

    await others.fill("bg-[url(/a.png)] italic")
    await expect(page.getByRole("alert").filter({ hasText: "url" })).toHaveText(
      URL_PROBLEM
    )
    await expect(others).toHaveAttribute("aria-invalid", "true")
    await expect(others).toHaveAccessibleDescription(URL_PROBLEM)
    await expect(button).toHaveCSS("font-style", "italic")
    await expect(button).toHaveCSS("background-image", "none")

    // Still there when the person goes on with something else.
    await type(panelField(page, "Height in pixels"), "56")
    await expect(button).toHaveCSS("height", "56px")
    await expect(others).toHaveValue("italic bg-[url(/a.png)]")
    await expect(others).toHaveAttribute("aria-invalid", "true")

    // What is stored can be opened again.
    await reload(page)
    await selectPart("Button", "Size lg")
    await expect(await openOtherClasses(page)).toHaveValue("italic")
  })

  test("is no problem once it is complete", async ({ page }) => {
    const { sample, selectPart } = await openEditor(page)
    const button = sample("button/default/lg")
    await selectPart("Button", "Size lg")
    const others = await openOtherClasses(page)

    await others.fill("w-[calc(100px+20px")
    await expect(others).toHaveAccessibleDescription(/is not a complete class/)
    await others.pressSequentially(")]")
    await expect(others).toHaveAttribute("aria-invalid", "false")
    await expect(others).toHaveValue("w-[calc(100px+20px)]")
    await expect(button).toHaveCSS("width", "120px")
  })

  test("cannot write CSS of its own", async ({ page }) => {
    const { preview, select } = await openEditor(page)
    await select("Button")
    const others = await openOtherClasses(page)
    await others.fill("h-8; } body { display: none } .x { color: red")

    await expect(others).toHaveAccessibleDescription(
      /^"h-8;" has ";" in it, which a class cannot have\./
    )
    await expect(preview.locator("body")).toHaveCSS("display", "block")
  })
})

test("a part can be reset alone, in all its states", async ({ page }) => {
  const { sample, selectPart } = await openEditor(page, {
    ...unedited,
    rules: {
      "cn-button-size-lg": "h-14",
      "cn-button-variant-outline": "hover:bg-destructive",
    },
  })
  await selectPart("Button", "Variant outline")
  const reset = page.getByRole("button", { name: "Reset this part" })
  await expect(sample("button/outline/lg")).toHaveCSS("height", "56px")

  await reset.click()

  await expect(sample("button/outline/default")).toHaveCSS(
    "background-color",
    "oklch(1 0 0)"
  )
  await expect(reset).toHaveAttribute("aria-disabled", "true")
  await expect(sample("button/outline/lg")).toHaveCSS("height", "56px")
  await expectRules(page, { "cn-button-size-lg": "h-14" })

  await undo(page).click()
  await expect(reset).toHaveAttribute("aria-disabled", "false")
})

test.describe("the state", () => {
  test("stays with another part that has it", async ({ page }) => {
    const { select, selectPart } = await openEditor(page)
    const state = page.getByRole("combobox", { name: "State" })
    await selectPart("Button", "Variant outline")
    await selectState(page, "Hover")

    await selectPart("Button", "Variant ghost")
    await expect(state).toContainText("Hover")
    await select("Input")
    await expect(state).toContainText("Hover")
    // A title cannot be hovered. It only has sizes.
    await selectPart("Card", "Title")
    await expect(state).toHaveCount(0)
    await selectPart("Button", "Variant ghost")
    await expect(state).toContainText("Default")
  })

  test("comes from the sample that is clicked", async ({ page }) => {
    const { sample, selectPart } = await openEditor(page)
    const state = page.getByRole("combobox", { name: "State" })

    await sample("button/outline/default/hover").click()
    await expect(state).toContainText("Hover")
    await expect(page.getByRole("main").getByRole("status")).toHaveText(
      "Selected: Button, Variant outline, Hover"
    )
    await sample("button/ghost/default/focus").click()
    await expect(state).toContainText("Focus")
    // The table with the sizes shows no state, so it does not change one.
    await sample("button/secondary/lg").click()
    await expect(state).toContainText("Focus")
    await sample("button/link/default/default").click()
    await expect(state).toContainText("Default")

    await selectPart("Button", "Size lg")
    await expect(state).toContainText("Default")
  })

  for (const { id, label } of currentCatalog.styles) {
    test(`shows for a moment where it can be seen in ${label}`, async ({
      page,
    }) => {
      const { preview, sample, selectPart } = await openEditorAt(
        page,
        "Button",
        createDesign(currentCatalog, id, "Test")
      )
      const lines = preview.locator(
        "body > [aria-hidden=true]:has(> div) > div"
      )
      await selectPart("Button", "Variant outline")
      await expect(lines).toHaveCount(await countWith(preview, "outline"))
      await expect(lines).toHaveCount(0)

      await selectState(page, "Hover")
      await expect(lines).toHaveCount(1)
      const box = await sample("button/outline/default/hover").boundingBox()
      expect(await lines.boundingBox()).toEqual(box)
      await expect(lines).toHaveCount(0)

      // Only the variants have a sample for each state.
      await selectPart("Button", "Size lg")
      await expect(lines).not.toHaveCount(0)
      await expect(lines).toHaveCount(0)
      await selectState(page, "Focus")
      await page.waitForTimeout(300)
      await expect(lines).toHaveCount(0)
    })
  }
})

test("a colour can be found and chosen with the keyboard", async ({ page }) => {
  const { sample, selectPart } = await openEditor(page)
  await selectPart("Button", "Variant default")
  const color = page.getByRole("combobox", { name: /^Background/ })

  await color.press("Enter")
  const search = page.getByRole("combobox", { name: "Find a colour" })
  await expect(search).toBeFocused()
  await page.keyboard.type("nothing like this")
  await expect(page.getByText("No colour has this name.")).toBeVisible()
  await search.fill("ring")
  await expect(page.getByRole("option").first()).toHaveText("Focus ring")
  await page.keyboard.press("Enter")

  await expect(color).toBeFocused()
  await expect(color).toHaveAccessibleName("Background Focus ring")
  await expect(sample("button/default/default")).toHaveCSS(
    "background-color",
    "oklch(0.708 0 0)"
  )
})

test("undo keys work in an open panel after each control", async ({ page }) => {
  const { selectPart } = await openEditor(page)
  await selectPart("Button", "Size lg")
  const weight = page.getByRole("combobox", { name: "Font weight" })
  await choose(weight, /^Bold/)
  await expect(weight).toContainText("Bold")

  await page.keyboard.press("Control+z")
  await expect(weight).not.toContainText("Bold")
  await page.keyboard.press("Control+Shift+z")
  await expect(weight).toContainText("Bold")

  await weight.click()
  await closeList(page)
  await page.keyboard.press("Control+z")
  await expect(weight).not.toContainText("Bold")
})

test("only the row that changes renders again", async ({ page }) => {
  const renderedSince = await watchRenders(page)
  const { selectPart } = await openEditorAt(page, "Button")
  await selectPart("Button", "Size lg")
  const slider = page.getByRole("slider", { name: "Height" })
  const field = panelField(page, "Height in pixels")
  await renderedSince()

  // The first edit also shows the arrow and makes the buttons available.
  for (const height of ["38", "40"]) {
    await slider.press("ArrowRight")
    await expect(field).toHaveValue(height)

    const rendered = await renderedSince()
    expect(rendered.filter((name) => name === "PropertyLine")).toHaveLength(1)
    expect(rendered).not.toContain("PropertyPanel")
  }
})

test("the names of the controls say what they belong to", async ({ page }) => {
  const { selectPart } = await openEditor(page)
  await selectPart("Button", "Variant outline")
  const panel = page.locator("#inspector")

  await expect(panel.getByRole("heading", { level: 3 })).toHaveText([
    "Size",
    "Shape",
    "Colour",
    "Type",
    "Effects",
    /^Other classes/,
  ])
  const names = await panel
    .locator("button, input:not([type=hidden]):not([aria-hidden=true])")
    .evaluateAll((controls) =>
      controls.map((control) => {
        const labelled = control.getAttribute("aria-labelledby")
        const byId = labelled
          ?.split(" ")
          .map((id) => document.getElementById(id)?.textContent ?? "")
          .join(" ")
        const labels = (control as HTMLInputElement).labels
        return (
          byId ??
          control.getAttribute("aria-label") ??
          labels?.[0]?.textContent ??
          control.textContent
        )
      })
    )
  expect(names.filter((name) => name.trim() === "")).toEqual([])
})

/** The class lists that are saved, by the id of their rule. Null before that. */
async function storedRules(page: Page): Promise<Record<string, string> | null> {
  const [text] = Object.values(await storedTexts(page))
  return text === undefined ? null : JSON.parse(text).design.rules
}

async function expectRules(page: Page, rules: Record<string, string>) {
  await expect.poll(() => storedRules(page)).toEqual(rules)
}

async function expectClasses(
  page: Page,
  ruleId: string,
  check: (classes: ReadonlyArray<string>) => void
) {
  await expect(async () => {
    const rules = await storedRules(page)
    check((rules?.[ruleId] ?? "").split(" "))
  }).toPass()
}

function countWith(preview: FrameLocator, variant: string): Promise<number> {
  return preview.locator(`.cn-button-variant-${variant}`).count()
}

function undo(page: Page): Locator {
  return page.getByRole("button", { name: "Undo" })
}

async function type(field: Locator, text: string) {
  await field.fill(text)
  await field.press("Enter")
}
