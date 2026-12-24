import { expect, test } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { DESIGN_FILE_NAME } from "@/domain/design-file"
import {
  openEditor,
  openEditorAt,
  openOtherClasses,
  payloadOf,
} from "./support/editor"
import { copyFrom, downloadZip, openExport } from "./support/export"
import { findFont, withFonts } from "./support/fonts"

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
    tokens: { shared: {}, light: {}, dark: { primary: "oklch(0.6 0.2 30)" } },
  })
  await page.getByRole("slider", { name: "Radius" }).press("ArrowRight")
  await selectPart("Button", "Size lg")
  await (await openOtherClasses(page)).fill("  h-14\n px-8 ")
  const dialog = await openExport(page)
  const command = await copyFrom(dialog, "Copy command")
  await expect(dialog.getByRole("status")).toHaveText("Copied.")

  const link = /^npx shadcn@latest add "(.+)"$/.exec(command)?.[1] ?? ""
  expect(link).toMatch(`${baseURL}/r/`)

  // What shadcn's CLI gets when someone runs the command.
  const item = await (await request.get(link)).json()
  expect(item).toMatchObject({
    cssVars: {
      light: { radius: "0.6875rem" },
      dark: { primary: "oklch(0.6 0.2 30)" },
    },
    files: expect.arrayContaining([
      expect.objectContaining({
        path: "registry/ui/button.tsx",
        content: expect.stringContaining(`lg: "gap-1.5 h-14 px-8"`),
      }),
    ]),
  })
})

test("the dialog says what the command replaces and needs", async ({
  page,
}) => {
  await openEditor(page)
  const dialog = await openExport(page)

  await expect(dialog).toContainText(
    "It replaces your theme and existing component files: Button, Input, Card, Badge, Select, Dialog, Tabs and Checkbox."
  )
  // The CLI warns about none of these.
  for (const need of ["shadcn/ui", "Base UI", "Tailwind CSS v4"]) {
    await expect(
      dialog
        .getByRole("listitem")
        .filter({ hasText: "Your project needs:" })
        .getByRole("listitem")
        .filter({ hasText: new RegExp(`^${need}\\.`) })
    ).toBeVisible()
  }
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

test("a design that is too long for the install command is offered the zip", async ({
  page,
}) => {
  const { select } = await openEditor(page)
  const classes = Array.from(
    { length: 2000 },
    (_, index) => `w-[${(index * 7919 * 104729) % 1_000_003}px]`
  )
  await select("Button")
  await (await openOtherClasses(page)).fill(classes.join(" "))
  const dialog = await openExport(page)

  await expect(dialog).toContainText(
    /This design is too large for an install command\. It needs \d+% more room than a command has\./
  )
  await expect(dialog).toContainText("The longest one is in Button, Base.")
  await expect(dialog.getByLabel("Install the design")).toBeHidden()
  await expect(dialog).toContainText("The zip has the whole design.")

  await dialog.getByRole("button", { name: "Show the zip" }).press("Enter")
  await expect(dialog.getByRole("tab", { name: "Zip" })).toBeFocused()
  const { files } = await downloadZip(dialog)
  // They all set the width, so the last one wins.
  expect(files["components/ui/button.tsx"]).toContain(classes.at(-1))

  // The outputs with only the theme have no command to send people to either.
  for (const tab of ["CSS", "Figma"]) {
    await dialog.getByRole("tab", { name: tab }).click()
    await expect(dialog).toContainText(
      "This design also changes Button. The zip includes that."
    )
    await dialog.getByRole("button", { name: "Show the zip" }).click()
    await expect(
      dialog.getByRole("button", { name: "Download zip" })
    ).toBeVisible()
  }
})

test("a class that does not work has to be fixed first", async ({ page }) => {
  const { select } = await openEditor(page)
  await select("Button")
  await (await openOtherClasses(page)).fill("rounded-hug")
  await expect(await openOtherClasses(page)).toHaveAttribute(
    "aria-invalid",
    "true"
  )
  const dialog = await openExport(page)
  await expect(dialog.getByRole("alert")).toContainText(
    `Button, Base: Tailwind does not know the class "rounded-hug".`
  )
  await expect(dialog.getByLabel("Install the design")).toBeHidden()
  await dialog.getByRole("tab", { name: "Zip" }).click()
  await expect(dialog.getByRole("alert")).toContainText(
    "Fix this to get the zip."
  )
  await expect(
    dialog.getByRole("button", { name: "Download zip" })
  ).toBeHidden()

  await page.keyboard.press("Escape")
  await (await openOtherClasses(page)).fill("rounded-lg")
  await expect(await openOtherClasses(page)).toHaveAttribute(
    "aria-invalid",
    "false"
  )
  await openExport(page)
  await expect(dialog.getByLabel("Install the design")).toBeVisible()
})

test("one click copies the CSS of the edited theme", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await openEditorAt(page, "Radius and spacing", {
    ...unedited,
    tokens: {
      shared: { "shadow-md": "4px 4px 0 0 oklch(0.6 0.2 30)" },
      light: { primary: "oklch(0.6 0.2 30)" },
      dark: {},
    },
  })
  await page.getByRole("slider", { name: "Radius" }).press("ArrowRight")
  const dialog = await openExport(page, "CSS")
  const css = await copyFrom(dialog, "Copy CSS")

  await expect(dialog.getByRole("status")).toHaveText("Copied.")
  expect(css).toMatch(
    /:root {[^}]*--primary: oklch\(0\.6 0\.2 30\);[^}]*--radius: 0.6875rem;/
  )
  // Not the same here: the design only changes light.
  expect(css).toMatch(/\.dark {[^}]*--primary: oklch\(0\.922 0 0\);/)
  expect(css).toMatch(
    /@theme inline {[^}]*--shadow-md: 4px 4px 0 0 oklch\(0\.6 0\.2 30\);/
  )
  // The fonts are those of a new project, so there is nothing to do for them.
  expect(css).not.toContain("--font-")
  await expect(dialog.getByRole("button", { name: /^Copy/ })).toHaveCount(1)
})

test("the CSS brings the fonts that a design changes", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await openEditor(
    page,
    withFonts({
      "font-sans": findFont("lora").value,
      "font-mono": findFont("jetbrains-mono").value,
    })
  )
  const dialog = await openExport(page, "CSS")

  expect(await copyFrom(dialog, "Copy command")).toBe(
    "npm install @fontsource-variable/lora @fontsource-variable/jetbrains-mono"
  )
  expect(await copyFrom(dialog, "Copy imports")).toBe(
    `@import "@fontsource-variable/lora";\n` +
      `@import "@fontsource-variable/jetbrains-mono";\n`
  )
  expect(await copyFrom(dialog, "Copy CSS")).toContain(
    "--font-sans: 'Lora Variable', serif;"
  )
  await expect(
    dialog.getByLabel("2. Load the fonts")
  ).toHaveAccessibleDescription(/^Paste this at the very top of your CSS file/)
  // Every font that the design uses is there, so there is none to add.
  await expect(dialog.getByRole("checkbox")).toBeHidden()
})

test("the CSS can bring the starting font to a project without it", async ({
  page,
}) => {
  await openEditor(page)
  const dialog = await openExport(page, "CSS")
  const css = dialog.getByLabel("Add the theme")
  await expect(css).not.toHaveValue(/--font-/)

  await dialog.getByRole("checkbox", { name: "Include Geist" }).click()

  await expect(css).toHaveValue(/--font-sans: 'Geist Variable', sans-serif;/)
  await expect(dialog.getByLabel("1. Install the font")).toHaveValue(
    "npm install @fontsource-variable/geist"
  )
})

test("the CSS can bring two starting fonts", async ({ page }) => {
  await openEditor(page, withFonts({}, "sera"))
  const dialog = await openExport(page, "CSS")
  const option = dialog.getByRole("checkbox", {
    name: "Include Playfair Display and Noto Sans",
  })
  await expect(option).toHaveAccessibleDescription(
    /^A new Sera project already has these fonts\./
  )

  await option.click()

  await expect(dialog.getByLabel("1. Install the fonts")).toHaveValue(
    "npm install @fontsource-variable/playfair-display " +
      "@fontsource-variable/noto-sans"
  )
  const css = dialog.getByLabel("Add the theme")
  await expect(css).toHaveValue(/--font-heading: 'Playfair Display Variable'/)
  await expect(css).toHaveValue(/--font-sans: 'Noto Sans Variable'/)
})

test("the CSS says that component changes are not included", async ({
  page,
}) => {
  const { select } = await openEditor(page)
  const dialog = await openExport(page, "CSS")
  await expect(dialog).toContainText("Component changes are not included.")
  const toInstall = dialog.getByRole("button", {
    name: "Show the install command",
  })
  await expect(toInstall).toBeHidden()
  await page.keyboard.press("Escape")

  for (const component of ["Button", "Card"]) {
    await select(component)
    await (await openOtherClasses(page)).fill("p-9")
  }
  // The dialog opens with the tab that was used last.
  await page.getByRole("button", { name: "Export" }).click()
  await expect(dialog).toContainText(
    "Component changes are not included. The CSS is only the theme. This design also changes Button and Card. The install command and the zip include that."
  )
  await toInstall.press("Enter")

  await expect(dialog.getByLabel("Install the design")).toBeVisible()
  await expect(
    dialog.getByRole("tab", { name: "Install command" })
  ).toBeFocused()
})

test("the install command brings the fonts that a design changes", async ({
  page,
  request,
}) => {
  const { select } = await openEditor(page)
  const dialog = await openExport(page)
  const command = dialog.getByLabel("Install the design")
  await expect(command).toBeVisible()
  await expect(dialog).not.toContainText("Next.js")
  await page.keyboard.press("Escape")

  await select("Fonts")
  await page.getByRole("combobox", { name: "Heading" }).click()
  await page.getByRole("option", { name: "Lora" }).click()
  await openExport(page)
  const link = /"(.+)"$/.exec(await command.inputValue())?.[1] ?? ""
  const { registryDependencies } = await (await request.get(link)).json()
  expect(registryDependencies).toHaveLength(1)

  // The CLI gets each font from an address of its own.
  const font = await request.get(registryDependencies[0])
  expect(await font.json()).toMatchObject({
    font: { variable: "--font-heading", import: "Lora" },
  })
})

test("the dialog says how to add fonts where the command cannot", async ({
  page,
}) => {
  await openEditor(page, withFonts({ "font-sans": findFont("lora").value }))
  const dialog = await openExport(page)

  await expect(dialog).toContainText(
    "With Next.js, the fonts need app/layout.tsx. The command cannot add them with the Pages Router"
  )
  await dialog.getByRole("button", { name: "Show the CSS" }).press("Enter")

  await expect(dialog.getByLabel("1. Install the font")).toBeVisible()
  await expect(dialog.getByRole("tab", { name: "CSS" })).toBeFocused()
})

test("every output can bring the starting font", async ({ page }) => {
  await openEditor(page, unedited)
  const dialog = await openExport(page)
  const command = dialog.getByLabel("Install the design")
  await expect(command).not.toHaveValue(/fonts=/)

  await dialog.getByRole("checkbox", { name: "Include Geist" }).click()
  await expect(command).toHaveValue(/\?fonts=all"$/)

  // It depends on the project, so it is the same for the other outputs.
  await dialog.getByRole("button", { name: "Show the CSS" }).click()
  await expect(dialog.getByLabel("1. Install the font")).toBeVisible()
  await dialog.getByRole("tab", { name: "Zip" }).click()
  await expect(dialog.getByLabel("1. Install the packages")).toHaveValue(
    /@fontsource-variable\/geist$/
  )
  const { files } = await downloadZip(dialog)
  expect(files["fonts.css"]).toContain("@fontsource-variable/geist")
  // The button for the command has a message of its own.
  const message = dialog.getByRole("status").filter({ hasText: "Downloaded" })
  await expect(message).toHaveText("Downloaded test.zip.")

  // Without the font, the steps are for another zip than the one just saved.
  await dialog.getByRole("checkbox", { name: "Include Geist" }).click()
  await expect(message).toBeHidden()
  expect((await downloadZip(dialog)).files["fonts.css"]).toBeUndefined()
})

test("one click downloads the finished files, the theme and a guide", async ({
  page,
}) => {
  await openEditor(page, {
    ...withFonts({ "font-sans": findFont("lora").value }),
    name: "..Acme (UI)",
    rules: { "cn-button-size-lg": "h-14 px-8" },
  })
  const dialog = await openExport(page, "Zip")
  const { fileName, files } = await downloadZip(dialog)

  expect(fileName).toBe("acme-ui.zip")
  expect(Object.keys(files).sort()).toEqual(
    [
      ...["badge", "button", "card", "checkbox", "dialog", "input"].map(
        (id) => `components/ui/${id}.tsx`
      ),
      ...["components/ui/select.tsx", "components/ui/tabs.tsx"],
      ...["tokens/Dark.tokens.json", "tokens/Light.tokens.json"],
      ...["README.md", "LICENSE-shadcn-ui.md", DESIGN_FILE_NAME],
      ...["fonts.css", "theme.css"],
    ].sort()
  )
  expect(files["components/ui/button.tsx"]).toContain(`lg: "h-14 px-8"`)
  expect(files["README.md"]).toContain(
    await dialog.getByLabel("1. Install the packages").inputValue()
  )

  // The same text as in the other tab.
  await dialog.getByRole("tab", { name: "CSS" }).click()
  await expect(dialog.getByLabel("3. Add the theme")).toHaveValue(
    files["theme.css"]?.trimEnd() ?? ""
  )
})

test("the dialog says what to do with the zip", async ({ page }) => {
  await openEditor(page, withFonts({ "font-sans": findFont("lora").value }))
  const dialog = await openExport(page, "Zip")

  await expect(dialog.getByLabel("1. Install the packages")).toHaveValue(
    "npm install @base-ui/react class-variance-authority cn lucide-react @fontsource-variable/lora"
  )
  await expect(dialog).toContainText(
    "Copy the files in components/ui to src/components/ui with Vite, or to components/ui with Next.js."
  )
  await expect(dialog).toContainText(
    "Paste the text of fonts.css at the very top of your CSS file: src/index.css with Vite, app/globals.css with Next.js. Then paste the text of theme.css at the end of the same file."
  )
  await expect(dialog).toContainText(
    "Step 2 replaces your own files for these components: Button, Input, Card, Badge, Select, Dialog, Tabs and Checkbox."
  )
  await expect(dialog).toContainText("Your project needs:")
})

test("a zip that takes long is only asked for once", async ({ page }) => {
  await openEditor(page)
  let requests = 0
  let answer = () => {}
  const isAnswered = new Promise<void>((resolve) => (answer = resolve))
  await page.route("**/download", async (route) => {
    requests++
    await isAnswered
    await route.continue()
  })
  const dialog = await openExport(page, "Zip")
  await dialog.getByRole("button", { name: "Download zip" }).press("Enter")

  // It keeps the focus, but does nothing when it is pressed again.
  const working = dialog.getByRole("button", { name: "Making the zip…" })
  await expect(working).toBeFocused()
  await expect(working).toBeDisabled()
  await page.keyboard.press("Enter")

  const download = page.waitForEvent("download")
  answer()
  await download
  await expect(
    dialog.getByRole("button", { name: "Download zip" })
  ).toBeFocused()
  expect(requests).toBe(1)
})

test("a failed download says why, and can be tried again", async ({ page }) => {
  await openEditor(page)
  const dialog = await openExport(page, "Zip")
  const button = dialog.getByRole("button", { name: "Download zip" })
  const error = dialog.getByRole("alert")

  await page.route("**/download", (route) => route.abort())
  await button.press("Enter")
  await expect(error).toHaveText(
    "Could not make the zip. The server did not answer. Check your connection and try again."
  )
  await expect(button).toBeFocused()

  await page.unroute("**/download")
  await page.route("**/download", (route) => route.fulfill({ status: 500 }))
  await button.press("Enter")
  await expect(error).toHaveText(
    "Could not make the zip. Something went wrong on the server. Try again."
  )

  // What the server says about a design that it cannot use.
  await page.unroute("**/download")
  await page.route("**/download", (route) =>
    route.continue({ postData: "damaged" })
  )
  await button.press("Enter")
  await expect(error).toHaveText(
    "Could not make the zip. This link is incomplete or damaged."
  )

  await page.unroute("**/download")
  await downloadZip(dialog)
  await expect(error).toBeHidden()
})

test("a link with more than a colour in a colour is refused", async ({
  page,
  request,
}) => {
  const value = "red; } </p><img src=x onerror=alert(1)>"
  const payload = payloadOf({
    ...unedited,
    tokens: { shared: {}, light: { "chart-1": value }, dark: {} },
  })
  const reason = `The light theme variable "chart-1" cannot be "${value}".`

  // The page quotes it, as text only.
  await page.goto(`/editor#${payload}`)
  await expect(page.getByText(reason)).toBeVisible()
  await expect(page.locator("img")).toHaveCount(0)

  const item = await request.get(`/r/${payload}`)
  expect(item.status()).toBe(404)
  expect((await item.json()).message).toContain(reason)
})
