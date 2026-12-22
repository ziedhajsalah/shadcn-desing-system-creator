import { expect, test } from "@playwright/test"
import type { FrameLocator, Locator, Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import type { CatalogFont, FontTokenId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { resolveDesign } from "@/domain/resolve-design"
import type { EditorMessage } from "@/preview/protocol"
import { openEditor } from "./support/editor"

const unedited = createDesign(currentCatalog, "nova", "Test")
const { fonts } = currentCatalog

test("the preview can show every font of the catalog", async ({ page }) => {
  const { preview } = await openEditor(page)
  await preview.locator("main").evaluate((main, items) => {
    for (const { id, value } of items) {
      const text = main.appendChild(document.createElement("p"))
      text.id = `font-${id}`
      text.style.fontFamily = value
      text.textContent = "The quick brown fox"
    }
  }, fonts)
  await fontsReady(preview)

  const used = await readUsedFonts(
    page,
    fonts.map(({ id }) => `#font-${id}`)
  )

  expect(used).toEqual(
    fonts.map(({ label }) => [{ name: label, isWebFont: true }])
  )
})

test.describe("downloads", () => {
  test("only Geist for a design without edits", async ({ page }) => {
    const files = watchFontFiles(page)
    const { preview } = await openEditor(page)
    await fontsReady(preview)

    expect(files()).toEqual(["geist-latin-wght-normal.woff2"])
  })

  test("one more file for another heading font", async ({ page }) => {
    const files = watchFontFiles(page)
    const { preview, sample } = await openEditor(page, {
      ...withFonts({ "font-heading": findFont("lora").value }),
      rules: { "cn-button-size-lg": "h-9 px-2.5 font-heading" },
    })
    await fontsReady(preview)

    expect(files()).toEqual([
      "geist-latin-wght-normal.woff2",
      "lora-latin-wght-normal.woff2",
    ])
    await expect(sample("button/default/lg")).toHaveCSS(
      "font-family",
      /Lora Variable/
    )
  })

  test("nothing from another computer", async ({ page }) => {
    const hosts = new Set<string>()
    page.on("request", (request) => {
      const { protocol, hostname } = new URL(request.url())
      if (protocol.startsWith("http")) hosts.add(hostname)
    })
    const { preview } = await openEditor(
      page,
      withFonts({
        "font-heading": findFont("playfair-display").value,
        "font-sans": findFont("inter").value,
        "font-mono": findFont("jetbrains-mono").value,
      })
    )
    await fontsReady(preview)

    expect([...hosts]).toEqual(["localhost"])
  })
})

test.describe("changing a font", () => {
  test("goes from the old font straight to the new one", async ({ page }) => {
    const { preview, sample } = await openEditor(page)
    await fontsReady(preview)
    const file = await holdFile(page, "lora-latin-wght-normal")
    const button = sample("button/default/default")
    const before = await readWidth(button)
    const widths = await button.evaluateHandle((element) => {
      const seen: Array<number> = []
      const look = () => {
        const { width } = element.getBoundingClientRect()
        if (width !== seen.at(-1)) seen.push(width)
        requestAnimationFrame(look)
      }
      look()
      return seen
    })

    await showDesign(page, withFonts({ "font-sans": findFont("lora").value }))
    await file.requested
    // Long enough for a wrong font to show.
    await button.evaluate(async () => {
      for (let frame = 0; frame < 5; frame++) {
        await new Promise(requestAnimationFrame)
      }
    })
    file.release()
    await expect(button).toHaveCSS("font-family", /Lora Variable/)
    await fontsReady(preview)

    expect(await readUsedFonts(page, [`${BUTTON} button`])).toEqual([
      [{ name: "Lora", isWebFont: true }],
    ])
    const after = await readWidth(button)
    await expect.poll(() => widths.jsonValue()).toEqual([before, after])
  })

  test("shows the text in another font if the file does not load", async ({
    page,
  }) => {
    await page.route("**/*lora-latin*", (route) => route.abort())
    const { preview, sample } = await openEditor(page)
    const button = sample("button/default/default")
    const design = withFonts({ "font-sans": findFont("lora").value })
    await showDesign(page, design)

    await expect(button).toHaveCSS("font-family", /Lora Variable/)
    await expect(button).toBeVisible()
    const [used] = await readUsedFonts(page, [`${BUTTON} button`])
    expect(used).toEqual([{ name: expect.any(String), isWebFont: false }])

    // The next font still works.
    await showDesign(
      page,
      withFonts({ "font-sans": findFont("noto-serif").value })
    )
    await expect(button).toHaveCSS("font-family", /Noto Serif Variable/)
    await fontsReady(preview)
    expect(await readUsedFonts(page, [`${BUTTON} button`])).toEqual([
      [{ name: "Noto Serif", isWebFont: true }],
    ])
  })

  test("never hides text while a font loads", async ({ page }) => {
    const { preview } = await openEditor(page)
    const displays = await preview
      .locator("html")
      .evaluate(({ ownerDocument }) =>
        Array.from(ownerDocument.fonts, ({ display }) => display)
      )

    expect(displays.length).toBeGreaterThan(fonts.length)
    expect(new Set(displays)).toEqual(new Set(["swap"]))
  })
})

const BUTTON = `[data-sample="button/default/default"]`

interface UsedFont {
  /** The name inside the file, so it shows what a package really holds. */
  readonly name: string
  /** False for a font that is installed on this computer. */
  readonly isWebFont: boolean
}

/** The fonts that the browser really drew the text of each element with. */
async function readUsedFonts(
  page: Page,
  selectors: ReadonlyArray<string>
): Promise<Array<Array<UsedFont>>> {
  const browser = await page.context().newCDPSession(page)
  await browser.send("DOM.enable")
  await browser.send("CSS.enable")
  const { root } = await browser.send("DOM.getDocument", {
    depth: -1,
    pierce: true,
  })
  const preview = findFrameDocument(root)
  if (!preview) throw new Error("The page has no iframe.")

  const used: Array<Array<UsedFont>> = []
  for (const selector of selectors) {
    const { nodeId } = await browser.send("DOM.querySelector", {
      nodeId: preview.nodeId,
      selector,
    })
    const read = await browser.send("CSS.getPlatformFontsForNode", { nodeId })
    used.push(
      read.fonts.map(({ familyName, isCustomFont }) => ({
        // A variable font adds the weight and size it starts with.
        name: familyName.replace(/ (Thin|ExtraLight|Light|\d+pt)\b/g, ""),
        isWebFont: isCustomFont,
      }))
    )
  }
  await browser.detach()
  return used
}

interface DomNode {
  readonly nodeId: number
  readonly children?: Array<DomNode>
  readonly contentDocument?: DomNode
}

function findFrameDocument(node: DomNode): DomNode | undefined {
  if (node.contentDocument) return node.contentDocument
  for (const child of node.children ?? []) {
    const found = findFrameDocument(child)
    if (found) return found
  }
  return undefined
}

/** The names of all font files requested so far, each once. */
function watchFontFiles(page: Page): () => Array<string> {
  const files = new Set<string>()
  page.on("request", (request) => {
    const file = /[^/]+\.woff2?(?=$|\?)/.exec(request.url())?.[0]
    if (file) files.add(file)
  })
  return () => [...files].sort()
}

/** Keeps a file from arriving until `release` is called. */
async function holdFile(page: Page, name: string) {
  let release = () => {}
  const released = new Promise<void>((resolve) => (release = resolve))
  await page.route(`**/*${name}*`, async (route) => {
    await released
    await route.continue()
  })
  return { requested: page.waitForRequest(`**/*${name}*`), release }
}

/** Sends the preview another theme, as the editor does after an edit. */
async function showDesign(page: Page, design: DesignSystem): Promise<void> {
  const { tokens } = resolveDesign(design, currentCatalog)
  const message: EditorMessage = { type: "theme", tokens }
  await page.evaluate((order) => {
    const preview = document.querySelector<HTMLIFrameElement>("iframe")
    preview?.contentWindow?.postMessage(
      { designPreviewFrom: "editor", message: order },
      window.location.origin
    )
  }, message)
}

/** Waits until no text on the page needs a font that is still loading. */
async function fontsReady(preview: FrameLocator): Promise<void> {
  await preview.locator("html").evaluate(async ({ ownerDocument }) => {
    await ownerDocument.fonts.ready
  })
}

function readWidth(element: Locator): Promise<number> {
  return element.evaluate((node) => node.getBoundingClientRect().width)
}

function withFonts(shared: Partial<Record<FontTokenId, string>>): DesignSystem {
  return { ...unedited, tokens: { shared, light: {}, dark: {} } }
}

function findFont(id: string): CatalogFont {
  const font = fonts.find((candidate) => candidate.id === id)
  if (!font) throw new Error(`The catalog has no font ${id}.`)
  return font
}
