import { expect } from "@playwright/test"
import type { Page } from "@playwright/test"
import { readFile, writeFile } from "node:fs/promises"
import { currentCatalog } from "@/catalog"
import { fontImports, themeCss } from "@/domain/theme-css"
import { payloadOf } from "../e2e/support/editor"
import {
  findFont,
  readFontsOfPage,
  watchFontFiles,
  withFonts,
} from "../e2e/support/fonts"
import type { TargetProject } from "./target-project"
import { test } from "./test"

// The designs go into one project, one after the other.
test.describe.configure({ mode: "serial" })

// The fonts would stay in the project for the other tests in this worker.
test.afterAll(({ project }) => project.resetCss())

test("installs the fonts for headings, text and code", async ({
  project,
  page,
  baseURL,
}) => {
  const design = withFonts({
    "font-heading": findFont("instrument-serif").value,
    "font-sans": findFont("lora").value,
    "font-mono": findFont("jetbrains-mono").value,
  })
  await project.add(`${baseURL}/r/${payloadOf(design)}`)

  expect(await openAndReadFonts(project, page)).toEqual({
    drawn: {
      heading: "Instrument Serif",
      text: "Lora",
      bold: "Lora",
      code: "JetBrains Mono",
      button: "Lora",
      cardTitle: "Instrument Serif",
    },
    files: [
      "instrument-serif-latin-400-normal.woff2",
      "jetbrains-mono-latin-wght-normal.woff2",
      "lora-latin-wght-normal.woff2",
    ],
  })
})

// The text for code goes to another font, and the others back to the first.
test("replaces the fonts of an earlier install", async ({
  project,
  page,
  baseURL,
}) => {
  const design = withFonts({ "font-mono": findFont("geist-mono").value })
  const link = `${baseURL}/r/${payloadOf(design)}?fonts=all`
  await project.add(link)
  await project.add(link)

  const css = await readFile(project.cssFile, "utf8")
  for (const text of [
    `@import "@fontsource-variable/geist-mono"`,
    "--font-mono:",
  ]) {
    expect(css.split(text), text).toHaveLength(2)
  }
  expect(await openAndReadFonts(project, page)).toEqual({
    drawn: {
      heading: "Geist",
      text: "Geist",
      bold: "Geist",
      code: "Geist Mono",
      button: "Geist",
      cardTitle: "Geist",
    },
    files: [
      "geist-latin-wght-normal.woff2",
      "geist-mono-latin-wght-normal.woff2",
    ],
  })
})

// The text of a Lyra project has the font for code.
test.describe("a new font for code leaves the text of a Lyra project alone", () => {
  const design = withFonts(
    { "font-mono": findFont("geist-mono").value },
    "lyra"
  )
  const expected = {
    drawn: {
      heading: "JetBrains Mono",
      text: "JetBrains Mono",
      bold: "JetBrains Mono",
      code: "Geist Mono",
      button: "JetBrains Mono",
      cardTitle: "JetBrains Mono",
    },
    files: [
      "geist-mono-latin-wght-normal.woff2",
      "jetbrains-mono-latin-wght-normal.woff2",
    ],
  }

  test.beforeAll(({ project }) => project.startAs("lyra"))
  test.beforeEach(({ project }) => project.resetCss())
  test.afterAll(({ project }) => project.startAs("nova"))

  test("with the install command", async ({ project, page, baseURL }) => {
    await project.add(`${baseURL}/r/${payloadOf(design)}`)

    expect(await openAndReadFonts(project, page)).toEqual(expected)
  })

  // Uses the packages of the test above.
  test("with the CSS to paste", async ({ project, page }) => {
    const { css, fonts } = themeCss(design, currentCatalog, "changed")
    const start = await readFile(project.cssFile, "utf8")
    await writeFile(project.cssFile, fontImports(fonts) + start + css)

    expect(await openAndReadFonts(project, page)).toEqual(expected)
  })
})

const ELEMENTS = {
  heading: "h1",
  text: "[data-slot=card-content]",
  bold: "strong",
  code: "code",
  button: "[data-slot=button]",
  cardTitle: "[data-slot=card-title]",
}

/** Builds the project. Gives the font that draws each element, and the files. */
async function openAndReadFonts(project: TargetProject, page: Page) {
  await project.runScript("build")
  const files = watchFontFiles(page)
  await page.goto(await project.serve())
  await expect(page.locator("h1")).toBeVisible()
  await page.evaluate(() => document.fonts.ready)

  const used = await readFontsOfPage(page, Object.values(ELEMENTS))
  const names = used.map((fonts) =>
    [
      ...new Set(
        fonts.map(({ name, isWebFont }) =>
          isWebFont ? name : `${name} of this computer`
        )
      ),
    ].join(" and ")
  )
  return {
    drawn: Object.fromEntries(
      Object.keys(ELEMENTS).map((element, index) => [element, names[index]])
    ),
    // Without the part that the build adds to the name.
    files: files().map((file) => file.replace(/-[\w-]{8}(?=\.woff2$)/, "")),
  }
}
