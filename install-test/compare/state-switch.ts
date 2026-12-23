import type { ComparedComponent, ComponentState } from "./component"
import type { SamplePage } from "./sample-page"

/**
 * Puts the elements of a component that can have states into one. The other samples
 * on the page stay as they are, because some show a state of their own.
 */
export type StateSwitch = (state: ComponentState) => Promise<void>

export async function createStateSwitch(
  { page, html }: SamplePage,
  { samples, stateful, states }: ComparedComponent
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
  const found = await Promise.all(
    findSamples(tree, new Set(samples)).map(({ nodeId }) =>
      devTools.send("DOM.querySelectorAll", {
        nodeId,
        selector: stateful.selector,
      })
    )
  )
  const nodeIds = found.flatMap((sample) => sample.nodeIds)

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
      (root, [sampleNames, selector, names, values]) => {
        const elements = sampleNames.flatMap((sample) => [
          ...(root
            .querySelector(`[data-sample="${sample}"]`)
            ?.querySelectorAll(selector) ?? []),
        ])
        for (const element of elements) {
          for (const name of names) element.removeAttribute(name)
          for (const [name, value] of Object.entries(values)) {
            element.setAttribute(name, value)
          }
        }
      },
      [samples, stateful.selector, allAttributes, attributes] as const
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

/** The samples with these names, on the page and in its iframes. */
function findSamples(
  node: DomNode,
  names: ReadonlySet<string>
): Array<DomNode> {
  const { attributes = [], children = [], contentDocument } = node
  // Names and values take turns.
  const name = attributes[attributes.indexOf("data-sample") + 1]
  if (attributes.includes("data-sample")) {
    return name !== undefined && names.has(name) ? [node] : []
  }
  const inner = contentDocument ? [contentDocument] : []
  return [...children, ...inner].flatMap((one) => findSamples(one, names))
}
