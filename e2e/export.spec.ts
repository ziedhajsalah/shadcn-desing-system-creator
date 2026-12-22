import { expect, test } from "@playwright/test"
import type { Locator, Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { openEditor, openEditorAt } from "./support/editor"

const unedited = createDesign(currentCatalog, "nova", "Test")

test("the install command installs the edited design", async ({
  page,
  context,
  request,
  baseURL,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  const { selectPart } = await openEditorAt(page, "Radius and spacing", {
    ...unedited,
    tokens: { shared: {}, light: {}, dark: { primary: "#ff0000" } },
  })
  await page.getByRole("slider", { name: "Radius" }).press("ArrowRight")
  await selectPart("Button", "Size lg")
  await page.getByLabel("Classes").fill("  h-14\n px-8 ")
  const dialog = await openExport(page)
  await dialog.getByRole("button", { name: "Copy command" }).click()
  await expect(dialog.getByRole("status")).toHaveText("Copied.")

  const command = await page.evaluate(() => navigator.clipboard.readText())
  const link = /^npx shadcn@latest add "(.+)"$/.exec(command)?.[1] ?? ""
  expect(link).toMatch(`${baseURL}/r/`)

  // What shadcn's CLI gets when someone runs the command.
  const item = await (await request.get(link)).json()
  expect(item).toMatchObject({
    cssVars: { light: { radius: "0.6875rem" }, dark: { primary: "#ff0000" } },
    files: expect.arrayContaining([
      expect.objectContaining({
        path: "registry/ui/button.tsx",
        content: expect.stringContaining(`lg: "h-14 px-8"`),
      }),
    ]),
  })
})

test("the dialog says that the app has to keep running", async ({ page }) => {
  await openEditor(page)
  const dialog = await openExport(page)

  await expect(dialog).toContainText(
    "Keep this app running until the command has finished."
  )
})

test("a command that cannot be copied can be selected", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("Refused."))
  })
  await openEditor(page)
  const dialog = await openExport(page)
  await dialog.getByRole("button", { name: "Copy command" }).click()

  await expect(dialog.getByRole("status")).toHaveText(/^Could not copy\./)
})

test("a design that is too long has no install command", async ({ page }) => {
  const { select } = await openEditor(page)
  const classes = Array.from(
    { length: 2000 },
    (_, index) => `w-[${(index * 7919 * 104729) % 1_000_003}px]`
  )
  await select("Button")
  await page.getByLabel("Classes").fill(classes.join(" "))
  const dialog = await openExport(page)

  await expect(
    dialog.getByText("This design has too many changes for an install command.")
  ).toBeVisible()
  await expect(dialog.getByLabel("Install command")).toBeHidden()
})

test("a class that does not work has to be fixed first", async ({ page }) => {
  const { select } = await openEditor(page)
  await select("Button")
  await page.getByLabel("Classes").fill("rounded-hug")
  await expect(page.getByLabel("Classes")).toHaveAttribute(
    "aria-invalid",
    "true"
  )
  const dialog = await openExport(page)
  await expect(dialog.getByRole("alert")).toContainText(
    `Button, Base: Tailwind does not know the class "rounded-hug".`
  )
  await expect(dialog.getByLabel("Install command")).toBeHidden()

  await page.keyboard.press("Escape")
  await page.getByLabel("Classes").fill("rounded-lg")
  await expect(page.getByLabel("Classes")).toHaveAttribute(
    "aria-invalid",
    "false"
  )
  await openExport(page)
  await expect(dialog.getByLabel("Install command")).toBeVisible()
})

async function openExport(page: Page): Promise<Locator> {
  await page.getByRole("button", { name: "Export" }).click()
  return page.getByRole("dialog", { name: "Export" })
}
