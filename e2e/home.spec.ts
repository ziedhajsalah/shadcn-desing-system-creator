import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { STYLE_DESCRIPTIONS } from "@/home/style-descriptions"
import { FIRST_LOAD, openEditor } from "./support/editor"
import { openFileButton } from "./support/files"
import {
  cardOf,
  contentsOf,
  fontsLoaded,
  openHome,
  readLayout,
} from "./support/home"
import { collectErrors } from "./support/hydration"
import {
  blockStorage,
  chooseInMenu,
  designCalled,
  designMenu,
  expectRadius,
  openAddress,
  renameTo,
  showRadius,
  storeDesigns,
} from "./support/saved-designs"

const acme = designCalled("Acme")
const bolt = designCalled("Bolt")

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false })

  test("the page says what the app does, and has the links", async ({
    page,
  }) => {
    await page.goto("/")
    const { title, start, designs } = contentsOf(page)

    await expect(title).toBeVisible()
    await expect(openFileButton(page)).toBeHidden()
    await expect(page.getByText("Make your own version")).toBeVisible()
    await expect(page.locator("noscript p")).toBeVisible()
    await expect(start).toHaveAttribute("href", "/editor?style=nova")
    for (const { label } of currentCatalog.styles) {
      const card = cardOf(page, label)
      await expect(card.getByRole("link")).toBeVisible()
      await expect(card.locator("[inert]")).toBeVisible()
    }
    await expect(designs).toBeHidden()
  })
})

test("a new visitor starts a design with one click", async ({ page }) => {
  await openHome(page)
  await expect(contentsOf(page).designs).toBeHidden()

  await contentsOf(page).start.click()

  await expect(designMenu(page)).toContainText("My design", {
    timeout: FIRST_LOAD,
  })
})

test("a click on the picture of a style starts a design too", async ({
  page,
}) => {
  await openHome(page)
  // A person holds the button for a moment.
  await page.getByText("Get updates").first().click({ force: true, delay: 200 })

  await expect(designMenu(page)).toBeVisible({ timeout: FIRST_LOAD })
})

test("offers every style, and says how they differ", async ({ page }) => {
  await openHome(page)
  const list = page
    .getByRole("region", { name: "Start a new design" })
    .getByRole("list")

  await expect(list.getByRole("listitem")).toHaveCount(
    currentCatalog.styles.length
  )
  for (const style of currentCatalog.styles) {
    const link = cardOf(page, style.label).getByRole("link")
    await expect(link).toHaveAccessibleName(`Start with ${style.label}`)
    await expect(link).toHaveAttribute("href", `/editor?style=${style.id}`)
    await expect(link).toHaveAccessibleDescription(
      new RegExp(`^${STYLE_DESCRIPTIONS[style.id]} .+ fonts?$`)
    )
  }
  await expect(
    cardOf(page, "Sera").getByRole("link")
  ).toHaveAccessibleDescription(/Playfair Display and Noto Sans fonts$/)
  // A screen reader hears nothing of the pictures.
  await expect(list.getByRole("button")).toHaveCount(0)
  await expect(list.getByRole("textbox")).toHaveCount(0)
})

test("a saved design can be opened again", async ({ page }) => {
  await storeDesigns(page, {
    acme: { ...acme, tokens: { ...acme.tokens, shared: { radius: "1rem" } } },
    bolt: createDesign(currentCatalog, "sera", "Bolt"),
    broken: "{",
  })
  await openHome(page)
  const links = contentsOf(page).designs.getByRole("link")
  await expect(links).toHaveText([
    /^AcmeNova\d/,
    /^BoltSera\d/,
    "Damaged designCannot be opened",
  ])
  await expect(page.getByText("This browser does not let")).toBeHidden()

  await links.first().click()
  await expect(designMenu(page)).toContainText("Acme", { timeout: FIRST_LOAD })
  await expectRadius(page, "16")

  await page.goBack()
  await links.last().click()
  await expect(
    page.getByRole("heading", { name: "cannot be opened" })
  ).toBeVisible()
})

test("without storage the page says so, and a design can start", async ({
  page,
}) => {
  await blockStorage(page)
  await openHome(page)
  await expect(contentsOf(page).designs).toContainText(
    "This browser does not let the app save designs."
  )

  await contentsOf(page).start.click()

  await expect(designMenu(page)).toContainText("My design", {
    timeout: FIRST_LOAD,
  })
})

test.describe("nothing moves when React takes over the page", () => {
  const visitors = {
    "someone new": async () => {},
    "someone with designs": async (page: Page) => {
      await storeDesigns(page, { acme, bolt, broken: "{" })
      await page.evaluate(() => localStorage.setItem("theme", "dark"))
    },
    "a browser without storage": blockStorage,
  }

  for (const [visitor, prepare] of Object.entries(visitors)) {
    for (const width of [360, 1280]) {
      test(`for ${visitor}, at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 720 })
        await prepare(page)
        const isScript = /\.[jt]sx?(\?|$)|\/@|\/node_modules\/\.vite\//
        await page.route(isScript, (route) =>
          route.request().resourceType() === "script"
            ? route.abort()
            : route.fallback()
        )
        await page.goto("/")
        await fontsLoaded(page)
        const before = await readLayout(page)

        await page.unroute(isScript)
        const errors = collectErrors(page)
        await openHome(page)
        if (visitor === "someone with designs") {
          await expect(contentsOf(page).designs.getByRole("link")).toHaveCount(
            3
          )
        }
        await fontsLoaded(page)

        expect(await readLayout(page)).toEqual(before)
        expect(errors).toEqual([])
      })
    }
  }
})

test.describe("from the editor", () => {
  test("the designs are there as soon as the page shows", async ({ page }) => {
    await openEditor(page)
    const { slider } = await showRadius(page)
    const home = page.getByRole("link", { name: "Home" })
    // The router already loads the page now, when nothing is saved yet.
    const loaded = page.waitForResponse(/home-page/)
    await home.hover()
    await loaded
    await slider.press("ArrowRight")
    const firstText = page.evaluate(
      () =>
        new Promise((resolve) => {
          new MutationObserver((_changes, observer) => {
            const designs = document.getElementById("your-designs")
            if (!designs) return
            observer.disconnect()
            resolve(designs.parentElement?.innerText)
          }).observe(document.body, { childList: true, subtree: true })
        })
    )

    await home.click()

    expect(await firstText).toMatch(
      /^Your designs\s+My design\s+Nova\s+\d\d:\d\d$/
    )
    await expect(page).toHaveTitle("shadcn design system creator")
  })

  test("leaving asks if the design cannot be saved", async ({ page }) => {
    await blockStorage(page)
    await openEditor(page)
    const { slider } = await showRadius(page)
    await slider.press("ArrowRight")
    const home = page.getByRole("link", { name: "Home" })
    const dialog = page.getByRole("alertdialog", {
      name: "Leave without saving?",
    })

    await home.click()
    await dialog.getByRole("button", { name: "Stay" }).click()
    await expect(slider).toHaveValue("11")
    await home.click()
    await dialog.getByRole("button", { name: "Leave" }).click()

    await expect(contentsOf(page).designs).toContainText(
      "This browser does not let the app save designs."
    )
  })

  test("a rename shows, also in a page that was open all the time", async ({
    page,
    context,
  }) => {
    await storeDesigns(page, { acme })
    await openHome(page)
    const { designs } = contentsOf(page)
    await expect(designs).toContainText("Acme")
    const other = await context.newPage()
    await openAddress(other, "/editor?design=acme")
    await renameTo(other, "Bolt")
    await other.getByRole("link", { name: "Home" }).click()
    await expect(contentsOf(other).designs).toContainText("Bolt")

    // What a page hears when someone comes back to it.
    await page.evaluate(() => window.dispatchEvent(new Event("focus")))

    await expect(designs).toContainText("Bolt")
  })

  test("the last design that is deleted leaves no empty list", async ({
    page,
    context,
  }) => {
    await storeDesigns(page, { acme })
    await openHome(page)
    const { designs } = contentsOf(page)
    await expect(designs).toBeVisible()
    const other = await context.newPage()
    await openAddress(other, "/editor?design=acme")
    await chooseInMenu(other, "Delete this design…")
    await other.getByRole("button", { name: "Delete", exact: true }).click()
    await expect(designMenu(other)).toContainText("My design")

    await page.evaluate(() => window.dispatchEvent(new Event("focus")))

    await expect(designs).toBeHidden()
  })
})

test("the keyboard only gets to the links and the button", async ({ page }) => {
  await storeDesigns(page, { acme, bolt })
  await openHome(page)
  const { designs } = contentsOf(page)
  const starts = currentCatalog.styles.map(({ label }) =>
    page.getByRole("link", { name: `Start with ${label}` })
  )

  for (const control of [
    designs.getByRole("link", { name: "Acme" }),
    designs.getByRole("link", { name: "Bolt" }),
    openFileButton(page),
    ...starts,
  ]) {
    await page.keyboard.press("Tab")
    await expect(control).toBeFocused()
  }
  await page.keyboard.press("Tab")
  await expect(page.locator("main :focus")).toHaveCount(0)
})

for (const width of [360, 768, 1280, 1600]) {
  test(`the page fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 })
    await storeDesigns(page, { acme: designCalled("x".repeat(60)), bolt: "{" })
    await openHome(page)
    await expect(contentsOf(page).designs.getByRole("link")).toHaveCount(2)

    const scrollWidth = await page.evaluate(
      () => document.documentElement.scrollWidth
    )
    expect(scrollWidth).toBe(width)
  })
}
