import type { Page } from "@playwright/test"

/**
 * Chromium's developer tools, open on a page with samples. A mouse can only hover
 * one sample at a time, but they can force the state on all of them.
 */
export interface DevTools {
  /** The first element in each of these samples, or null if it has none. */
  readonly find: (
    samples: ReadonlyArray<string>,
    selector: string
  ) => Promise<ReadonlyArray<NodeId | null>>
  /** The fonts that draw the text of an element, in the order of their names. */
  readonly readFonts: (nodeId: NodeId) => Promise<ReadonlyArray<DrawnFont>>
  /** Makes elements look as if they are in pseudo-classes, and all others not. */
  readonly force: (
    pseudoClasses: ReadonlyMap<NodeId, ReadonlyArray<string>>
  ) => Promise<void>
}

export interface DrawnFont {
  /** The name inside the font file. */
  readonly name: string
  /** False for a font that is installed on this computer. */
  readonly isWebFont: boolean
}

/** What the developer tools call an element. */
type NodeId = number

/**
 * Opens them once for all components, because they first go through the whole page.
 * They stay open until the page closes.
 */
export async function openDevTools(page: Page): Promise<DevTools> {
  const session = await page.context().newCDPSession(page)
  await session.send("DOM.enable")
  await session.send("CSS.enable")
  const { root } = await session.send("DOM.getDocument", {
    depth: -1,
    pierce: true,
  })
  const cells = new Map(findSamples(root))
  let forced: ReadonlyMap<NodeId, ReadonlyArray<string>> = new Map()

  return {
    find: async (samples, selector) => {
      const found = await Promise.all(
        samples.map((sample) => {
          const nodeId = cells.get(sample)
          if (nodeId === undefined) {
            throw new Error(`There is no sample ${sample}.`)
          }
          return session.send("DOM.querySelector", { nodeId, selector })
        })
      )
      return found.map(({ nodeId }) => (nodeId === 0 ? null : nodeId))
    },
    readFonts: async (nodeId) => {
      const { fonts } = await session.send("CSS.getPlatformFontsForNode", {
        nodeId,
      })
      return fonts
        .map(({ familyName, isCustomFont }) => ({
          name: familyName,
          isWebFont: isCustomFont,
        }))
        .sort((first, second) => first.name.localeCompare(second.name))
    },
    force: async (pseudoClasses) => {
      const before = forced
      forced = pseudoClasses
      const changed = [...new Set([...before.keys(), ...forced.keys()])]
        .map((nodeId) => ({
          nodeId,
          old: before.get(nodeId) ?? [],
          forcedPseudoClasses: [...(forced.get(nodeId) ?? [])],
        }))
        .filter(({ old, forcedPseudoClasses }) => {
          return old.join() !== forcedPseudoClasses.join()
        })
      await Promise.all(
        changed.map(({ nodeId, forcedPseudoClasses }) =>
          session.send("CSS.forcePseudoState", { nodeId, forcedPseudoClasses })
        )
      )
    },
  }
}

/** The part of a node that we use of what the developer tools send. */
interface DomNode {
  readonly nodeId: NodeId
  readonly attributes?: ReadonlyArray<string>
  readonly children?: ReadonlyArray<DomNode>
  readonly contentDocument?: DomNode
}

/** The cells of the samples by their names, on the page and in its iframes. */
function findSamples(node: DomNode): Array<readonly [string, NodeId]> {
  const { attributes = [], children = [], contentDocument } = node
  if (attributes.includes("data-sample")) {
    // Names and values take turns.
    const name = attributes[attributes.indexOf("data-sample") + 1] ?? ""
    return [[name, node.nodeId]]
  }
  const inner = contentDocument ? [contentDocument] : []
  return [...children, ...inner].flatMap(findSamples)
}
