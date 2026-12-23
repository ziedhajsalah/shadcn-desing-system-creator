import { statefulElements } from "./component"
import type { ComparedComponent, ComponentState } from "./component"
import type { SamplePage } from "./sample-page"

/**
 * Puts the samples of a component into a state. The other samples on the page stay
 * as they are.
 */
export type StateSwitch = (state: ComponentState) => Promise<void>

export async function createStateSwitch(
  { page, html }: SamplePage,
  component: ComparedComponent
): Promise<StateSwitch> {
  const { samples, states } = component
  const selectors = statefulElements(component)
  // With the attributes they have now: a checked checkbox stays checked.
  const elements = await html.evaluateHandle(
    (root, [sampleNames, css, attributes]) =>
      sampleNames
        .map((name) => root.querySelector(`[data-sample="${name}"]`))
        .flatMap((sample) => css.map((one) => sample?.querySelector(one)))
        .filter((element) => element instanceof Element)
        .map((element) => ({
          element,
          atRest: Object.fromEntries(
            attributes.map((name) => [name, element.getAttribute(name)])
          ),
        })),
    [
      samples,
      selectors,
      states.flatMap(({ attributes }) => Object.keys(attributes)),
    ] as const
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
    findSamples(tree, new Set(samples)).flatMap(({ nodeId }) =>
      selectors.map((selector) =>
        devTools.send("DOM.querySelector", { nodeId, selector })
      )
    )
  )
  // Zero means that the sample has no such element.
  const nodeIds = found.map(({ nodeId }) => nodeId).filter((id) => id !== 0)

  return async ({ pseudoClasses, attributes }) => {
    await Promise.all(
      nodeIds.map((nodeId) =>
        devTools.send("CSS.forcePseudoState", {
          nodeId,
          forcedPseudoClasses: [...pseudoClasses],
        })
      )
    )
    await elements.evaluate((all, changes) => {
      for (const { element, atRest } of all) {
        for (const [name, value] of Object.entries({ ...atRest, ...changes })) {
          if (value === null) element.removeAttribute(name)
          else element.setAttribute(name, value)
        }
      }
    }, attributes)
  }
}

/** The part of a node that we use of what the developer tools send. */
interface DomNode {
  readonly nodeId: number
  readonly attributes?: ReadonlyArray<string>
  readonly children?: ReadonlyArray<DomNode>
  readonly contentDocument?: DomNode
}

/** The cells with these samples, on the page and in its iframes. */
function findSamples(
  node: DomNode,
  names: ReadonlySet<string>
): Array<DomNode> {
  const { attributes = [], children = [], contentDocument } = node
  if (attributes.includes("data-sample")) {
    // Names and values take turns.
    const name = attributes[attributes.indexOf("data-sample") + 1]
    return name !== undefined && names.has(name) ? [node] : []
  }
  const inner = contentDocument ? [contentDocument] : []
  return [...children, ...inner].flatMap((child) => findSamples(child, names))
}
