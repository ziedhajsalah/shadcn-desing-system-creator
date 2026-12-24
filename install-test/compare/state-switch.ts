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
  { html, devTools }: Pick<SamplePage, "html" | "devTools">,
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
  const nodes = await Promise.all(
    targets.map(async ({ name, selector }) => ({
      name,
      nodeIds: await devTools.find(samples, selector),
    }))
  )

  const showOn = async (
    on: ReadonlyArray<string>,
    state: Pick<
      ComponentState,
      "pseudoClasses" | "attributes" | "attributesAround"
    >
  ) => {
    await devTools.force(
      new Map(
        nodes
          .filter(({ name }) => on.includes(name))
          .flatMap(({ nodeIds }) => nodeIds)
          .filter((nodeId) => nodeId !== null)
          .map((nodeId) => [nodeId, state.pseudoClasses])
      )
    )
    await elements.evaluate(
      (all, changes) => {
        // In this order, because an element can have two names here: the first tab
        // of a bar can also be the selected one.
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
            if (value === element.getAttribute(name)) continue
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
    },
  }
}
