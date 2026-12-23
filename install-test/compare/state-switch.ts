import { NOTHING, elementsIn } from "./component"
import type { ComparedComponent, ComponentState } from "./component"
import type { SamplePage } from "./sample-page"

/** Only for the samples of one component. The others stay as they are. */
export interface StateSwitch {
  readonly show: (state: ComponentState) => Promise<void>
  /** Leaves the samples in the states that they are really in. */
  readonly showNone: () => Promise<void>
  /** The same, for good. */
  readonly close: () => Promise<void>
}

/** The name here of the element that a sample is in. */
const AROUND = "(around)"

export async function createStateSwitch(
  { page, html }: SamplePage,
  component: ComparedComponent
): Promise<StateSwitch> {
  const { samples, states } = component
  const names = [
    ...new Set(states.flatMap((one) => elementsIn(one, component))),
  ]
  const targets = names.map((name) => {
    const selector = component.elements[name]
    if (!selector) throw new Error(`There is no element "${name}".`)
    return { name, selector }
  })
  // With the attributes they have now: a checked checkbox stays checked.
  const elements = await html.evaluateHandle(
    (root, [sampleNames, inside, around, attributes]) =>
      sampleNames
        .map((name) => root.querySelector(`[data-sample="${name}"]`))
        .flatMap((sample) => [
          { name: around, element: sample },
          ...inside.map(({ name, selector }) => ({
            name,
            element: sample?.querySelector(selector),
          })),
        ])
        .flatMap(({ name, element }) =>
          element instanceof Element ? [{ name, element }] : []
        )
        .map(({ name, element }) => ({
          name,
          element,
          atRest: Object.fromEntries(
            attributes.map((one) => [one, element.getAttribute(one)])
          ),
        })),
    [
      samples,
      targets,
      AROUND,
      states.flatMap(({ attributes, attributesAround }) =>
        Object.keys({ ...attributes, ...attributesAround })
      ),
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
    findSamples(tree, new Set(samples)).flatMap(({ nodeId: sampleId }) =>
      targets.map(async ({ name, selector }) => {
        const { nodeId } = await devTools.send("DOM.querySelector", {
          nodeId: sampleId,
          selector,
        })
        return { name, nodeId }
      })
    )
  )
  // Zero means that the sample has no such element.
  const nodes = found.filter(({ nodeId }) => nodeId !== 0)

  const showOn = async (
    on: ReadonlyArray<string>,
    state: Pick<
      ComponentState,
      "pseudoClasses" | "attributes" | "attributesAround"
    >
  ) => {
    const force = (isOn: boolean, forcedPseudoClasses: Array<string>) =>
      Promise.all(
        nodes
          .filter(({ name }) => on.includes(name) === isOn)
          .map(({ nodeId }) =>
            devTools.send("CSS.forcePseudoState", {
              nodeId,
              forcedPseudoClasses,
            })
          )
      )
    // In this order, because an element can have two names here: the first tab of a
    // bar can also be the selected one.
    await force(false, [])
    await force(true, [...state.pseudoClasses])
    await elements.evaluate(
      (all, changes) => {
        for (const { name, element, atRest } of all) {
          if (!changes[name]) write(element, atRest)
        }
        for (const { name, element, atRest } of all) {
          if (changes[name]) write(element, { ...atRest, ...changes[name] })
        }

        function write(
          element: Element,
          attributes: Readonly<Record<string, string | null>>
        ) {
          for (const [name, value] of Object.entries(attributes)) {
            if (value === null) element.removeAttribute(name)
            else element.setAttribute(name, value)
          }
        }
      },
      Object.fromEntries([
        ...on.map((name) => [name, state.attributes]),
        [AROUND, state.attributesAround],
      ]) as Readonly<Record<string, ComponentState["attributes"] | undefined>>
    )
  }
  const showNone = () => showOn([], NOTHING)

  return {
    show: (state) => showOn(elementsIn(state, component), state),
    showNone,
    close: async () => {
      await showNone()
      await elements.dispose()
      await devTools.detach()
    },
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
