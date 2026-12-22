import { expect, test } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { countCompiles, openEditorAt } from "./support/editor"

const unedited = createDesign(currentCatalog, "nova", "Test")

test("both show in the preview without a compile", async ({ page }) => {
  const compiles = await countCompiles(page)
  const { sample } = await openEditorAt(page, "Radius and spacing")
  const button = sample("button/default/default")
  const compilesBefore = await compiles()
  expect(compilesBefore).toBeGreaterThan(0)

  await page.getByRole("slider", { name: "Radius" }).press("ArrowRight")
  await expect(button).toHaveCSS("border-radius", "11px")
  await page.getByRole("textbox", { name: "Radius" }).fill("2")
  await expect(button).toHaveCSS("border-radius", "2px")

  await page.getByRole("slider", { name: "Spacing" }).press("ArrowRight")
  await expect(button).toHaveCSS("height", "34px")
  await page.getByRole("textbox", { name: "Spacing" }).fill("5")
  await expect(button).toHaveCSS("height", "40px")

  expect(await compiles()).toBe(compilesBefore)
})

for (const { label, property, limits } of [
  {
    label: "Radius",
    property: "border-radius",
    limits: [
      { typed: "500", value: "32", shown: "32px" },
      { typed: "-4", value: "0", shown: "0px" },
      { typed: "7.5", value: "7.5", shown: "7.5px" },
    ],
  },
  {
    label: "Spacing",
    property: "height",
    // The button is 8 steps high.
    limits: [
      { typed: "40", value: "6", shown: "48px" },
      { typed: "0", value: "3", shown: "24px" },
      { typed: "4.5", value: "4.5", shown: "36px" },
    ],
  },
]) {
  test(`${label} stays in its range, also when typed`, async ({ page }) => {
    const { sample } = await openEditorAt(page, "Radius and spacing")
    const field = page.getByRole("textbox", { name: label })
    const slider = page.getByRole("slider", { name: label })

    for (const { typed, value, shown } of limits) {
      await field.fill(typed)
      // Already while someone types.
      await expect(sample("button/default/default")).toHaveCSS(property, shown)
      await field.press("Enter")
      await expect(field).toHaveValue(value)
      await expect(field).toBeFocused()
    }

    const [highest, lowest] = limits
    await slider.press("End")
    await slider.press("ArrowRight")
    await expect(field).toHaveValue(highest?.value ?? "")
    await slider.press("Home")
    await slider.press("ArrowLeft")
    await expect(field).toHaveValue(lowest?.value ?? "")
  })
}

test("an empty field keeps the last value", async ({ page }) => {
  await openEditorAt(page, "Radius and spacing")
  const field = page.getByRole("textbox", { name: "Radius" })
  await field.fill("20")
  await field.fill("")
  await field.blur()

  await expect(field).toHaveValue("20")
})

test("a value from outside the range is shown and kept", async ({ page }) => {
  const { sample } = await openEditorAt(page, "Radius and spacing", {
    ...unedited,
    tokens: {
      shared: { radius: "calc(1rem + 2px)", spacing: "0.5rem" },
      light: {},
      dark: {},
    },
  })
  const button = sample("button/default/default")
  const radius = page.getByRole("textbox", { name: "Radius" })
  const spacing = page.getByRole("textbox", { name: "Spacing" })

  await expect(page.getByText("calc(1rem + 2px)")).toBeVisible()
  await expect(radius).toHaveValue("")
  await expect(spacing).toHaveValue("8")
  for (const field of [radius, spacing]) {
    await field.focus()
    await field.blur()
  }
  await expect(button).toHaveCSS("border-radius", "18px")
  await expect(button).toHaveCSS("height", "64px")
  await expect(page.getByRole("button", { name: "Undo" })).toHaveAttribute(
    "aria-disabled",
    "true"
  )
})
