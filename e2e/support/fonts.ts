import type { FrameLocator, Page } from "@playwright/test"
import { currentCatalog } from "@/catalog"
import type { CatalogFont, FontTokenId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"

/** An unedited design with other fonts. */
export function withFonts(
  shared: Partial<Record<FontTokenId, string>>,
  styleId = "nova"
): DesignSystem {
  const unedited = createDesign(currentCatalog, styleId, "Test")
  return { ...unedited, tokens: { shared, light: {}, dark: {} } }
}

export function findFont(id: string): CatalogFont {
  const font = currentCatalog.fonts.find((candidate) => candidate.id === id)
  if (!font) throw new Error(`The catalog has no font ${id}.`)
  return font
}

export interface UsedFont {
  /** The name inside the file, so it shows what a package really holds. */
  readonly name: string
  /** False for a font that is installed on this computer. */
  readonly isWebFont: boolean
}

/**
 * The fonts that the browser really drew the text of each element with, in the
 * preview. For a page of its own, use `readFontsOfPage`.
 */
export async function readUsedFonts(
  page: Page,
  selectors: ReadonlyArray<string>
): Promise<Array<Array<UsedFont>>> {
  return readFonts(page, selectors, (root) => {
    const preview = findFrameDocument(root)
    if (!preview) throw new Error("The page has no iframe.")
    return preview
  })
}

export async function readFontsOfPage(
  page: Page,
  selectors: ReadonlyArray<string>
): Promise<Array<Array<UsedFont>>> {
  return readFonts(page, selectors, (root) => root)
}

async function readFonts(
  page: Page,
  selectors: ReadonlyArray<string>,
  findDocument: (root: DomNode) => DomNode
): Promise<Array<Array<UsedFont>>> {
  const browser = await page.context().newCDPSession(page)
  await browser.send("DOM.enable")
  await browser.send("CSS.enable")
  const { root } = await browser.send("DOM.getDocument", {
    depth: -1,
    pierce: true,
  })
  const { nodeId: documentId } = findDocument(root)

  const used: Array<Array<UsedFont>> = []
  for (const selector of selectors) {
    const { nodeId } = await browser.send("DOM.querySelector", {
      nodeId: documentId,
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
export function watchFontFiles(page: Page): () => Array<string> {
  const files = new Set<string>()
  page.on("request", (request) => {
    const file = /[^/]+\.woff2?(?=$|\?)/.exec(request.url())?.[0]
    if (file) files.add(file)
  })
  return () => [...files].sort()
}

/** Waits until no text on the page needs a font that is still loading. */
export async function fontsReady(preview: FrameLocator): Promise<void> {
  await preview.locator("html").evaluate(async ({ ownerDocument }) => {
    await ownerDocument.fonts.ready
  })
}
