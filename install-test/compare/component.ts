import type { StateId } from "@/domain/catalog"

/** What to compare of one component. Each other component is one more of these. */
export interface ComparedComponent {
  /** As in the catalog. */
  readonly id: string
  /** The `data-sample` names of its examples on the preview page. */
  readonly samples: ReadonlyArray<string>
  /**
   * The elements to compare in each sample: a selector for each name that the
   * messages use. It can end with a pseudo-element, such as `button::after`. A
   * sample can lack one, such as an icon.
   */
  readonly elements: Readonly<Record<string, string>>
  /** The names of the elements that get into the states. Without it, the first one. */
  readonly statesOn?: ReadonlyArray<string>
  /**
   * The states that the test puts those elements into. The first is the component
   * at rest. Leave out the states that some samples are really in.
   */
  readonly states: ReadonlyArray<ComponentState>
}

/** How a component gets into a state. */
export interface ComponentState {
  /** For messages. */
  readonly name: string
  /** What it is in the catalog. Two if they come together. */
  readonly ids: ReadonlyArray<StateId>
  readonly pseudoClasses: ReadonlyArray<string>
  readonly attributes: Readonly<Record<string, string>>
}

type StateLook = Partial<Pick<ComponentState, "pseudoClasses" | "attributes">>

export const HOVER: StateLook = { pseudoClasses: ["hover"] }
export const FOCUS: StateLook = { pseudoClasses: ["focus", "focus-visible"] }
export const INVALID: StateLook = { attributes: { "aria-invalid": "true" } }

/**
 * Every one of these states, and every two of them that can come together: an open
 * menu button is often hovered too. Only then does it show which state's classes
 * win.
 */
export function combineStates(
  ids: ReadonlyArray<StateId>,
  looks: Readonly<Partial<Record<StateId, StateLook>>>
): Array<ComponentState> {
  const states = ids.map((id): ComponentState => {
    const look = looks[id]
    if (!look) throw new Error(`The test cannot show the state "${id}" yet.`)
    return { name: id, ids: [id], pseudoClasses: [], attributes: {}, ...look }
  })
  const canCombine = states.filter(
    ({ name }) => name !== "default" && name !== "disabled"
  )
  const pairs = canCombine.flatMap((first, index) =>
    canCombine.slice(index + 1).map((second) => ({
      name: `${first.name} + ${second.name}`,
      ids: [...first.ids, ...second.ids],
      pseudoClasses: [...first.pseudoClasses, ...second.pseudoClasses],
      attributes: { ...first.attributes, ...second.attributes },
    }))
  )
  return [...states, ...pairs]
}

/** The selectors of the elements that get into the states. */
export function statefulElements({
  elements,
  statesOn = Object.keys(elements).slice(0, 1),
}: Pick<ComparedComponent, "elements" | "statesOn">): Array<string> {
  return statesOn.map((name) => {
    const selector = elements[name]
    if (!selector) throw new Error(`There is no element "${name}".`)
    return selector
  })
}
