import { expect, test } from "@playwright/test"
import type { Page } from "@playwright/test"
import {
  openEditor,
  openOtherClasses,
  payloadOf,
  waitForEditor,
} from "./support/editor"
import { copyFrom } from "./support/export"
import {
  changeRadius,
  chooseInMenu,
  designCalled,
  designMenu,
  expectRadius,
  fillStorage,
  openAddress,
  reload,
  renameTo,
  showRadius,
  stopTimers,
  storeDesigns,
  storedNames,
  storedTexts,
} from "./support/saved-designs"
import {
  linkTo,
  openShare,
  payloadOfText,
  sharedBanner,
  typeHash,
} from "./support/sharing"

const acme = designCalled("Acme")
/** What the other person made. An unedited design has a radius of 10. */
const theirs = {
  ...acme,
  tokens: { ...acme.tokens, shared: { radius: "1rem" } },
}
const LINK = `/editor#${payloadOf(theirs)}`

/** The address of a stored design, with nothing else in it. */
const STORED = /\/editor\?design=[a-z]{16}$/

const FROM_LINK = /\/editor\?design=[a-z]{16}#[\w-]+$/

async function expectSaved(page: Page) {
  await expect(page.getByText("Saved", { exact: true })).toBeVisible()
}

test("the link opens the same design in another browser", async ({
  page,
  context,
  browser,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  const { selectPart, setColorScheme } = await openEditor(page)
  await changeRadius(page, "ArrowRight")
  await setColorScheme("dark")
  await page.getByRole("button", { name: "Colours", exact: true }).click()
  const colour = page.getByRole("textbox", { name: "Main colour", exact: true })
  await colour.fill("#ff0000")
  await colour.press("Enter")
  await selectPart("Button", "Size default")
  await (await openOtherClasses(page)).fill("italic")
  await renameTo(page, "Zoës & Co")
  await expect(designMenu(page)).toContainText("Zoës & Co")
  const dialog = await openShare(page)
  const link = await copyFrom(dialog, "Copy link")
  await expect(dialog.getByRole("status")).toHaveText("Copied.")

  const other = await (await browser.newContext()).newPage()
  await other.goto(link)
  const { sample } = await waitForEditor(other)

  await expect(sharedBanner(other)).toBeVisible()
  await expect(designMenu(other)).toContainText("Zoës & Co")
  const button = sample("button/default/default")
  await expect(button).toHaveCSS("font-style", "italic")
  await expect(button).toHaveCSS("border-radius", "11px")
  // Nothing is lost: from there, the link is the same.
  expect(await linkTo(other)).toBe(link)
  expect(await storedTexts(other)).toEqual({})
})

test("sharing works with only a keyboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"])
  await openEditor(page)
  const share = page.getByRole("button", { name: "Share" })
  await share.press("Enter")
  const dialog = page.getByRole("dialog", { name: "Share" })

  await expect(dialog.getByRole("button", { name: "Copy link" })).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(dialog.getByRole("status")).toHaveText("Copied.")
  await page.keyboard.press("Tab")
  const field = dialog.getByRole("textbox", { name: "Link" })
  await expect(field).toBeFocused()
  await expect(field).toHaveAccessibleDescription(
    "It holds the design as it is now. After a change, share a new link."
  )
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    await field.inputValue()
  )
  await page.keyboard.press("Escape")
  await expect(share).toBeFocused()
})

test("a link that cannot be copied can be selected", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("Refused."))
  })
  await openEditor(page)
  const dialog = await openShare(page)
  await dialog.getByRole("button", { name: "Copy link" }).click()
  await expect(dialog.getByRole("status")).toHaveText(/^Could not copy\./)

  const field = dialog.getByRole("textbox", { name: "Link" })
  await field.focus()
  const selected = await field.evaluate((element: HTMLTextAreaElement) =>
    element.value.slice(element.selectionStart, element.selectionEnd)
  )
  expect(selected).toMatch(/^http.+\/editor#[\w-]+$/)
})

test.describe("the address of the app", () => {
  const NOTE = "This link only works on this computer."

  test("on localhost comes with a note", async ({ page }) => {
    await openEditor(page)
    await expect(await openShare(page)).toContainText(NOTE)
  })

  test("elsewhere needs no note", async ({ page, baseURL }) => {
    // Another address for the same server.
    const host = "http://design.example"
    await page.route(`${host}/**`, async (route) => {
      const url = route.request().url().replace(host, `${baseURL}`)
      await route.fulfill({ response: await route.fetch({ url }) })
    })
    await page.goto(`${host}/editor`)
    await waitForEditor(page)
    const dialog = await openShare(page)

    await expect(dialog.getByRole("textbox", { name: "Link" })).toHaveValue(
      /^http:\/\/design\.example\/editor#/
    )
    await expect(dialog).not.toContainText(NOTE)
  })
})

test("a design that does not fit in a link says so", async ({ page }) => {
  const classes = "p-4 ".repeat(70_000).trim()
  await storeDesigns(page, { acme: { ...acme, rules: { "cn-card": classes } } })
  await openAddress(page, "/editor?design=acme")
  const dialog = await openShare(page)

  await expect(dialog.getByRole("alert")).toHaveText(
    "This design cannot be shared with a link. This design is too large to fit in a link."
  )
  await expect(dialog.getByRole("button", { name: "Copy link" })).toHaveCount(0)
})

test("the first edit saves a copy, and leaves other designs alone", async ({
  page,
}) => {
  await storeDesigns(page, { acme })
  const before = await storedTexts(page)
  await openAddress(page, LINK)
  await expectRadius(page, "16")
  await expect(sharedBanner(page)).toBeVisible()
  await expect(designMenu(page)).toContainText("Acme 2")
  await expect(
    page.getByRole("status").filter({ hasText: "shared" })
  ).toHaveText(
    "You’re viewing a shared design. Your first change saves a copy in this browser. You already have a design called “Acme”, so this one is “Acme 2” here."
  )
  // Without an edit, the address still has the design.
  await expect(page).toHaveURL(FROM_LINK)
  await reload(page)
  await expectRadius(page, "16")
  await expect(sharedBanner(page)).toBeVisible()
  expect(await storedTexts(page)).toEqual(before)

  await changeRadius(page, "ArrowRight")
  await expectSaved(page)
  await expect(sharedBanner(page)).toHaveCount(0)
  await expect(page).toHaveURL(STORED)
  await expect(designMenu(page)).toContainText("Acme 2")

  expect(await storedTexts(page)).toMatchObject(before)
  expect(await storedNames(page)).toEqual(["Acme", "Acme 2"])
  await reload(page)
  await expectRadius(page, "17")
  await expect(sharedBanner(page)).toHaveCount(0)
})

test("the same link gives a copy for each time that someone edits it", async ({
  page,
}) => {
  await openAddress(page, LINK)
  await expect(designMenu(page)).toHaveText("Design:Acme")
  await openAddress(page, LINK)
  await changeRadius(page, "ArrowRight")
  await expectSaved(page)
  expect(await storedNames(page)).toEqual(["Acme"])

  await openAddress(page, LINK)
  await expectRadius(page, "16")
  await changeRadius(page, "ArrowLeft")
  await expectSaved(page)
  expect(await storedNames(page)).toEqual(["Acme", "Acme 2"])
})

test("back and forward keep a shared design", async ({ page }) => {
  await openAddress(page, LINK)
  await expectRadius(page, "16")
  await chooseInMenu(page, "New design")
  await expect(designMenu(page)).toContainText("My design")

  await page.goBack()
  await expect(designMenu(page)).toContainText("Acme")
  await expectRadius(page, "16")
  await expect(sharedBanner(page)).toBeVisible()
  await stopTimers(page)
  await changeRadius(page, "ArrowRight")
  await page.goForward()
  await expect(designMenu(page)).toContainText("My design")

  await page.goBack()
  await expect(designMenu(page)).toContainText("Acme")
  await expectRadius(page, "17")
  await expect(sharedBanner(page)).toHaveCount(0)
  await expect(page).toHaveURL(STORED)
})

test.describe("opening a link in the tab with another design", () => {
  for (const [how, openLink] of [
    ["the whole address", (page: Page) => openAddress(page, LINK)],
    [
      "only the part after the #",
      (page: Page) => typeHash(page, payloadOf(theirs)),
    ],
  ] as const) {
    test(`keeps its latest edits, with ${how}`, async ({ page }) => {
      await storeDesigns(page, { acme })
      await openAddress(page, "/editor?design=acme")
      await expectRadius(page, "10")
      const before = await storedTexts(page)
      await stopTimers(page)
      await changeRadius(page, "ArrowRight")
      expect(await storedTexts(page)).toEqual(before)

      await openLink(page)
      await expect(sharedBanner(page)).toBeVisible()
      await expect(page).toHaveURL(FROM_LINK)
      await expectRadius(page, "16")
      await changeRadius(page, "ArrowRight")
      await expectSaved(page)

      await page.goBack()
      await expect(designMenu(page)).toHaveText("Design:Acme")
      await expectRadius(page, "11")
      await page.goForward()
      await expect(designMenu(page)).toContainText("Acme 2")
      await expectRadius(page, "17")
    })
  }

  test("asks first if they cannot be saved", async ({ page }) => {
    await storeDesigns(page, { acme })
    await openAddress(page, "/editor?design=acme")
    await expectRadius(page, "10")
    await fillStorage(page)
    await changeRadius(page, "ArrowRight")
    await expect(page.getByText("Not saved.")).toBeVisible()

    let asked = page.waitForEvent("dialog")
    await typeHash(page, payloadOf(theirs))
    let dialog = await asked
    expect(dialog.type()).toBe("beforeunload")
    await dialog.dismiss()
    await expectRadius(page, "11")
    await expect(page).toHaveURL(/\/editor\?design=acme$/)
    // The app does not ask a second time.
    await expect(page.getByRole("alertdialog")).toHaveCount(0)

    asked = page.waitForEvent("dialog")
    await typeHash(page, payloadOf(theirs))
    dialog = await asked
    await dialog.accept()
    await expect(sharedBanner(page)).toBeVisible()
    await expectRadius(page, "16")
  })
})

test("another link can replace one after the #", async ({ page }) => {
  await openAddress(page, `/editor#${payloadOf(theirs).slice(0, -5)}`)
  await expect(
    page.getByRole("heading", { name: "This link cannot be opened" })
  ).toBeVisible()
  // Someone adds what was missing.
  await typeHash(page, payloadOf(theirs))
  await expectRadius(page, "16")

  expect(await storedTexts(page)).toEqual({})
  await stopTimers(page)
  await changeRadius(page, "ArrowRight")
  await typeHash(page, payloadOf(designCalled("Bolt")))
  await expect(designMenu(page)).toContainText("Bolt")
  await expectRadius(page, "10")
  // The edit made a copy of the first one.
  expect(await storedNames(page)).toEqual(["Acme"])
})

test("one notice at a time says whether a copy is saved", async ({ page }) => {
  await openAddress(page, LINK)
  await fillStorage(page)
  await expect(sharedBanner(page)).toBeVisible()
  await changeRadius(page, "ArrowRight")

  await expect(page.getByText("Not saved.")).toBeVisible()
  await expect(sharedBanner(page)).toHaveCount(0)
  await page.evaluate(() => localStorage.removeItem("filler"))
  await page.getByRole("button", { name: "Try again" }).click()
  await expectSaved(page)
  await expect(sharedBanner(page)).toHaveCount(0)
})

test("without storage a shared design opens, and only that is said", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Access is denied.", "SecurityError")
      },
    })
  })
  await openAddress(page, LINK)

  await expectRadius(page, "16")
  await expect(page.getByText("Not saved.")).toBeVisible()
  await expect(sharedBanner(page)).toHaveCount(0)
})

for (const [width, height] of [
  [1280, 720],
  // The page scrolls here.
  [390, 500],
] as const) {
  test(`the controls stay in place when the banner goes, at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height })
    await openAddress(page, LINK)
    const { slider } = await showRadius(page)
    await slider.focus()
    const top = (await slider.boundingBox())?.y
    await expect(sharedBanner(page)).toBeAttached()

    await slider.press("ArrowRight")
    await expect(sharedBanner(page)).toHaveCount(0)

    expect((await slider.boundingBox())?.y).toBe(top)
  })
}

test.describe("a broken link", () => {
  const payload = payloadOf(theirs)
  const asText = (change: object) =>
    payloadOfText(JSON.stringify({ ...theirs, ...change }))

  for (const [kind, hash, message, detail] of [
    ["is empty", "", "A part of this link is missing or changed.", ""],
    [
      "is cut off",
      payload.slice(0, -10),
      "A part of this link is missing or changed.",
      "",
    ],
    [
      "has a wrong character",
      payload.replace(/^./, "z"),
      "A part of this link is missing or changed.",
      "",
    ],
    [
      "is too large",
      payloadOfText(JSON.stringify(theirs).padEnd(300_000)),
      "This link holds more than a design can have",
      "",
    ],
    [
      "has a newer format",
      asText({ schemaVersion: 2 }),
      "A newer version of this app probably made this link.",
      "",
    ],
    [
      "needs newer shadcn files",
      asText({ catalogVersion: "2999-01" }),
      "A newer version of this app probably made this link.",
      "",
    ],
    [
      "has something unknown in it",
      asText({ rules: { "cn-nope": "p-4" } }),
      "The link probably changed on its way",
      `Unknown style rule "cn-nope".`,
    ],
  ] as const) {
    test(`that ${kind} says what to do`, async ({ page }) => {
      await storeDesigns(page, { acme })
      await openAddress(page, `/editor#${hash}`)

      await expect(
        page.getByRole("heading", { name: "This link cannot be opened" })
      ).toBeVisible()
      const main = page.getByRole("main")
      await expect(main).toContainText(message)
      await expect(main).toContainText(detail)
      await expect(main).toContainText(/sk for the link again, and copy all/)
      // It is not one of the person's own designs.
      await expect(
        page.getByRole("heading", { name: "Your designs", exact: true })
      ).toBeVisible()
      await expect(page.getByRole("button", { name: /^Delete/ })).toHaveCount(0)
      expect(Object.keys(await storedTexts(page))).toEqual(["acme"])
    })
  }

  test("offers other designs, and a new one", async ({ page }) => {
    await storeDesigns(page, { acme })
    await openAddress(page, "/editor#x")
    await page.getByRole("link", { name: "Acme" }).click()
    await expect(designMenu(page)).toHaveText("Design:Acme")

    await page.goBack()
    await page.getByRole("link", { name: "New design" }).click()
    await expect(designMenu(page)).toContainText("My design")
    await expect(sharedBanner(page)).toHaveCount(0)
  })
})

for (const [what, link] of [
  ["a full stop after it", `${LINK}.`],
  ["a bracket after it", `${LINK})`],
  ["the bracket of a mail program after it", `${LINK}%3E`],
  ["the mark of a chat program after it", `${LINK}?utm_source=chat`],
  ["a space in it", `${LINK.slice(0, -20)} ${LINK.slice(-20)}`],
] as const) {
  test(`a link opens with ${what}`, async ({ page }) => {
    await openAddress(page, link)

    await expectRadius(page, "16")
    await expect(sharedBanner(page)).toBeVisible()
  })
}

test("the address of someone's own design says how to share it", async ({
  page,
}) => {
  await openAddress(page, "/editor?design=theirs")

  await expect(page.getByRole("main")).toContainText(
    "Did someone send you this address? Then ask for a link"
  )
})
