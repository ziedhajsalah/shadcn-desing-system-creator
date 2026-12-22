import type { ComponentState } from "./component"
import type { SamplePage } from "./sample-page"

/** Puts every sample on a page into a state. */
export type StateSwitch = (state: ComponentState) => Promise<void>

export async function createStateSwitch(
  { page, html }: SamplePage,
  states: ReadonlyArray<ComponentState>
): Promise<StateSwitch> {
  const allAttributes = states.flatMap(({ attributes }) =>
    Object.keys(attributes)
  )
  // A mouse can only hover one sample at a time, but Chromium's developer tools
  // can force the state on all of them.
  const devTools = await page.context().newCDPSession(page)
  await devTools.send("DOM.enable")
  await devTools.send("CSS.enable")
  const { root: tree } = await devTools.send("DOM.getDocument", {
    depth: -1,
    pierce: true,
  })
  const nodeIds = findSamples(tree).map(({ nodeId }) => nodeId)

  return async ({ pseudoClasses, attributes }) => {
    await Promise.all(
      nodeIds.map((nodeId) =>
        devTools.send("CSS.forcePseudoState", {
          nodeId,
          forcedPseudoClasses: [...pseudoClasses],
        })
      )
    )
    await html.evaluate(
      (root, [names, values]) => {
        for (const sample of root.querySelectorAll("[data-sample] > *")) {
          for (const name of names) sample.removeAttribute(name)
          for (const [name, value] of Object.entries(values)) {
            sample.setAttribute(name, value)
          }
        }
      },
      [allAttributes, attributes] as const
    )
  }
}

/** The part of a node that we use of what the developer tools send. */
interface DomNode {
  readonly nodeId: number
  readonly attributes?: ReadonlyArray<string>
  readonly children?: ReadonlyArray<DomNode>
  readonly contentDocument?: DomNode
}

/** The components on the page and in its iframes. */
function findSamples(node: DomNode): Array<DomNode> {
  const children = node.children ?? []
  if (node.attributes?.includes("data-sample")) return [...children]
  const inner = node.contentDocument ? [node.contentDocument] : []
  return [...children, ...inner].flatMap(findSamples)
}
