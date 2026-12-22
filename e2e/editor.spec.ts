import { expect, test } from "@playwright/test"
import { openEditor } from "./support/editor"

// These test the temporary page in src/editor/trial.

test("the install command installs the edited design", async ({
  page,
  context,
  request,
  baseURL,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await openEditor(page)
  await page.getByLabel("Radius").press("ArrowRight")
  await page.getByLabel("Dark").check()
  await page.getByLabel("Primary colour (dark)").fill("#ff0000")
  await page.getByLabel("Button rule").selectOption("cn-button-size-lg")
  await page.getByLabel("Classes").fill("  h-14\n px-8 ")
  await page.getByRole("button", { name: "Copy command" }).click()
  await expect(page.getByRole("status")).toHaveText("Copied.")

  const command = await page.evaluate(() => navigator.clipboard.readText())
  const link = /^npx shadcn@latest add "(.+)"$/.exec(command)?.[1] ?? ""
  expect(link).toMatch(`${baseURL}/r/`)

  // What shadcn's CLI gets when someone runs the command.
  const item = await (await request.get(link)).json()
  expect(item).toMatchObject({
    cssVars: { light: { radius: "0.65rem" }, dark: { primary: "#ff0000" } },
    files: expect.arrayContaining([
      expect.objectContaining({
        path: "registry/ui/button.tsx",
        content: expect.stringContaining(`lg: "h-14 px-8"`),
      }),
    ]),
  })
})

test("a design that is too long has no install command", async ({ page }) => {
  await openEditor(page)
  const classes = Array.from(
    { length: 2000 },
    (_, index) => `w-[${(index * 7919 * 104729) % 1_000_003}px]`
  )
  await page.getByLabel("Classes").fill(classes.join(" "))

  await expect(
    page.getByText("This design has too many changes for an install command.")
  ).toBeVisible()
  await expect(page.getByLabel("Install command")).toBeHidden()
})

test("reset removes every change", async ({ page }) => {
  const { sample } = await openEditor(page)
  const command = page.getByLabel("Install command")
  const classes = page.getByLabel("Classes")
  const [startCommand, startClasses] = [
    await command.inputValue(),
    await classes.inputValue(),
  ]

  await page.getByLabel("Radius").press("End")
  await classes.fill("h-20 ")
  await expect(sample("button/default/default")).toHaveCSS(
    "border-radius",
    "0px"
  )
  await page.getByRole("button", { name: "Reset all changes" }).click()

  await expect(command).toHaveValue(startCommand)
  await expect(classes).toHaveValue(startClasses)
  await expect(sample("button/default/default")).toHaveCSS(
    "border-radius",
    "10px"
  )
})

test("every control can be reached with the keyboard", async ({ page }) => {
  await openEditor(page)

  for (const control of [
    page.getByRole("radio", { name: "Light" }),
    page.getByLabel("Primary colour (light)"),
    page.getByLabel("Radius"),
    page.getByLabel("Button rule"),
    page.getByLabel("Classes"),
    page.getByRole("button", { name: "Reset all changes" }),
    page.getByLabel("Install command"),
    page.getByRole("button", { name: "Copy command" }),
  ]) {
    await page.keyboard.press("Tab")
    await expect(control).toBeFocused()
  }
})
