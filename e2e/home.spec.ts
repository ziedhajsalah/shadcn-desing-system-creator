import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import { createDesign } from "@/domain/create-design"
import { PREVIEW_VIEWS } from "@/preview/views"
import type { PreviewViewId } from "@/preview/views"
import { FIRST_LOAD, openEditor } from "./support/editor"
import { openFileButton } from "./support/files"
import { collectErrors, waitForHydration } from "./support/hydration"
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
import { expectView } from "./support/views"

const acme = designCalled("Acme")
const bolt = designCalled("Bolt")

function contentsOf(page: Page) {
  return {
    title: page.getByRole("heading", { level: 1 }),
    start: page.getByRole("link", { name: "Start with Nova" }),
    designs: page.getByRole("region", { name: "Your designs" }),
  }
}

async function openHome(page: Page) {
  await page.goto("/")
  await waitForHydration(contentsOf(page).title)
}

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
  await page
    .getByText("Invite someone")
    .first()
    .click({ force: true, delay: 200 })

  await expect(designMenu(page)).toBeVisible({ timeout: FIRST_LOAD })
})

test("offers every style of the catalog", async ({ page }) => {
  await openHome(page)
  const styles = page.getByRole("region", { name: "Start a new design" })

  await expect(styles.getByRole("listitem")).toHaveCount(
    currentCatalog.styles.length
  )
  for (const { id, label } of currentCatalog.styles) {
    await expect(
      styles.getByRole("link", { name: `Start with ${label}` })
    ).toHaveAttribute("href", `/editor?style=${id}`)
  }
})

test("a saved design can be opened again", async ({ page }) => {
  await storeDesigns(page, {
    acme: { ...acme, tokens: { ...acme.tokens, shared: { radius: "1rem" } } },
    bolt,
    broken: "{",
  })
  await openHome(page)
  const links = contentsOf(page).designs.getByRole("link")
  await expect(links).toHaveText([
    /^Acme\d/,
    /^Bolt\d/,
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
        const before = await readLayout(page)

        await page.unroute(isScript)
        const errors = collectErrors(page)
        await openHome(page)
        if (visitor === "someone with designs") {
          await expect(contentsOf(page).designs.getByRole("link")).toHaveCount(
            3
          )
        }

        expect(await readLayout(page)).toEqual(before)
        expect(errors).toEqual([])
      })
    }
  }
})

/** Where the visible parts of the page are, without the designs themselves. */
async function readLayout(page: Page) {
  return page.evaluate(async () => {
    await document.fonts.ready
    return [...document.querySelectorAll("main :is(h1, h2, h3, p, ul, button)")]
      .filter((element) => element.checkVisibility())
      .map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect()
        const text = element.matches("ul") ? "list" : element.textContent
        return [text, x, y, width, height].join(" ")
      })
  })
}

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

    expect(await firstText).toMatch(/^Your designs\s+My design\s+\d\d:\d\d$/)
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

/** The parts of the picture, by the view that has them too. */
const PICTURE_PARTS = {
  component: [
    ".cn-button-variant-default.cn-button-size-default",
    ".cn-button-variant-outline.cn-button-size-default",
  ],
  dashboard: [],
  settings: [
    ".cn-card",
    ".cn-card-header",
    ".cn-card-title",
    ".cn-card-description",
    ".cn-card-footer",
    ".cn-input",
  ],
  "sign-in": [".cn-badge-variant-secondary"],
} as const satisfies Record<PreviewViewId, ReadonlyArray<string>>

for (const { id: styleId, label } of currentCatalog.styles) {
  test(`the picture of ${label} looks like the preview`, async ({ page }) => {
    // Wide enough for the preview to have the same breakpoints.
    await page.setViewportSize({ width: 1600, height: 900 })
    await openHome(page)
    const picture = page
      .getByRole("listitem")
      .filter({ has: page.getByRole("link", { name: `Start with ${label}` }) })
      .locator("[inert]")
    const readPicture = async (scheme: "light" | "dark") => {
      const half = picture.locator(
        scheme === "dark" ? "> .dark" : "> :not(.dark)"
      )
      const looks: Record<string, unknown> = {}
      for (const part of Object.values(PICTURE_PARTS).flat()) {
        looks[part] = await half.locator(part).evaluate(readLook)
      }
      return looks
    }
    const inPicture = [await readPicture("light"), await readPicture("dark")]

    const { preview, setColorScheme } = await openEditor(
      page,
      createDesign(currentCatalog, styleId, "Test")
    )
    const readPreview = async (scheme: "light" | "dark") => {
      await setColorScheme(scheme)
      const looks: Record<string, unknown> = {}
      for (const { id, label: view } of PREVIEW_VIEWS) {
        await page.getByRole("button", { name: view, exact: true }).click()
        await expectView(preview, id)
        for (const part of PICTURE_PARTS[id]) {
          const element = preview
            .locator(part)
            .filter({ visible: true })
            .first()
          looks[part] = await element.evaluate(readLook)
        }
      }
      return looks
    }

    expect(inPicture).toEqual([
      await readPreview("light"),
      await readPreview("dark"),
    ])
  })
}

/** What a style decides, and not the text or the room that there is. */
function readLook(element: Element): Record<string, string> {
  const style = getComputedStyle(element)
  const isCard = element.matches("[class*=cn-card]")
  // In some styles it has a text size without a line height.
  const isBadge = element.matches(".cn-badge")
  return Object.fromEntries(
    [
      // A card is as high as what is in it, and a badge as the lines around it.
      ...(isCard || isBadge ? [] : ["height"]),
      ...(isBadge ? [] : ["line-height"]),
      "background-color",
      "border",
      "border-radius",
      "box-shadow",
      "color",
      "font-family",
      "font-size",
      "font-weight",
      "gap",
      "letter-spacing",
      "padding",
      "text-transform",
    ].map((property) => [property, style.getPropertyValue(property)])
  )
}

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
