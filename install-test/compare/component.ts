import type { StateId } from "@/domain/catalog"

/** What to compare of one component. Each other component is one more of these. */
export interface ComparedComponent {
  /** The `data-sample` names of its examples on the preview page. */
  readonly samples: ReadonlyArray<string>
  /**
   * The elements to compare in each sample: a selector for each name that the
   * messages use. A sample can lack one, such as an icon.
   */
  readonly elements: Readonly<Record<string, string>>
  /** The first is the component at rest. Each other one has to change something. */
  readonly states: ReadonlyArray<ComponentState>
}

/** How a component gets into a state. */
export interface ComponentState {
  /** For messages. */
  readonly name: string
  readonly pseudoClasses: ReadonlyArray<string>
  readonly attributes: Readonly<Record<string, string>>
}

/**
 * Every state that the catalog lists for a component, and every two of them that
 * can come together: an open menu button is often hovered too. Only then does it
 * show which state's classes win.
 */
export function combineStates(
  ids: ReadonlyArray<StateId>,
  looks: Readonly<Partial<Record<StateId, Partial<ComponentState>>>>
): Array<ComponentState> {
  const states = ids.map((id): ComponentState => {
    const look = looks[id]
    if (!look) throw new Error(`The test cannot show the state "${id}" yet.`)
    return { name: id, pseudoClasses: [], attributes: {}, ...look }
  })
  const canCombine = states.filter(
    ({ name }) => name !== "default" && name !== "disabled"
  )
  const pairs = canCombine.flatMap((first, index) =>
    canCombine.slice(index + 1).map((second) => ({
      name: `${first.name} + ${second.name}`,
      pseudoClasses: [...first.pseudoClasses, ...second.pseudoClasses],
      attributes: { ...first.attributes, ...second.attributes },
    }))
  )
  return [...states, ...pairs]
}
