import type { ComparedComponent, ComponentState } from "./component"
import type { SamplePage } from "./sample-page"

/**
 * Puts the samples of a component into a state. The other samples on the page stay
 * as they are, because some show a state of their own.
 */
export type StateSwitch = (state: ComponentState) => Promise<void>

export async function createStateSwitch(
  { page, html }: SamplePage,
  { samples, states }: ComparedComponent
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
  const nodeIds = findSamples(tree, new Set(samples)).map(
    ({ nodeId }) => nodeId
  )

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
      (root, [sampleNames, names, values]) => {
        for (const element of root.querySelectorAll("[data-sample] > *")) {
          const sample = element.parentElement?.dataset.sample ?? ""
          if (!sampleNames.includes(sample)) continue
          for (const name of names) element.removeAttribute(name)
          for (const [name, value] of Object.entries(values)) {
            element.setAttribute(name, value)
          }
        }
      },
      [samples, allAttributes, attributes] as const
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

/** The components in these samples, on the page and in its iframes. */
function findSamples(
  { attributes = [], children = [], contentDocument }: DomNode,
  names: ReadonlySet<string>
): Array<DomNode> {
  // Names and values take turns.
  const name = attributes[attributes.indexOf("data-sample") + 1]
  if (attributes.includes("data-sample")) {
    return name !== undefined && names.has(name) ? [...children] : []
  }
  const inner = contentDocument ? [contentDocument] : []
  return [...children, ...inner].flatMap((node) => findSamples(node, names))
}
