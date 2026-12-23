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
   * at rest. A state that some samples are really in can be left out.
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
  /** Null removes one. */
  readonly attributes: Readonly<Record<string, string | null>>
  /** For the element that the sample is in, because some classes look there. */
  readonly attributesAround: Readonly<Record<string, string>>
  /** The names of the elements that get into it, if not those of `statesOn`. */
  readonly on?: ReadonlyArray<string>
}

type StateLook = Partial<Omit<ComponentState, "name" | "ids">>

/** How a component looks at rest. */
export const NOTHING = {
  pseudoClasses: [],
  attributes: {},
  attributesAround: {},
}

export const HOVER: StateLook = { pseudoClasses: ["hover"] }
export const FOCUS: StateLook = { pseudoClasses: ["focus", "focus-visible"] }
/** The attributes that Base UI sets. */
export const DISABLED: StateLook = {
  attributes: { disabled: "", "data-disabled": "" },
}
export const INVALID: StateLook = { attributes: { "aria-invalid": "true" } }

/** What a disabled element cannot be too. It can be invalid, for example. */
const NOT_WHILE_DISABLED: ReadonlyArray<StateId> = ["hover", "focus", "open"]

/**
 * Every one of these states, and every two of them that can come together: an open
 * menu button is often hovered too. Only then does it show which state's classes
 * win.
 */
export function combineStates(
  ids: ReadonlyArray<StateId>,
  looks: Readonly<Partial<Record<StateId, StateLook>>>
): Array<ComponentState> {
  const states = ids.map((id) => {
    const look = looks[id]
    if (!look) throw new Error(`The test cannot show the state "${id}" yet.`)
    return { id, ids: [id], name: id, ...NOTHING, ...look }
  })
  const others = states.filter(({ id }) => id !== "default")
  const pairs = others.flatMap((first, index) =>
    others
      .slice(index + 1)
      .filter((second) => canComeTogether(first.id, second.id))
      .map((second) => ({
        name: `${first.name} + ${second.name}`,
        ids: [first.id, second.id],
        pseudoClasses: [...first.pseudoClasses, ...second.pseudoClasses],
        attributes: { ...first.attributes, ...second.attributes },
        attributesAround: {},
      }))
  )
  return [...states.map(({ id: _, ...state }) => state), ...pairs]
}

function canComeTogether(...ids: ReadonlyArray<StateId>): boolean {
  return (
    !ids.includes("disabled") ||
    !ids.some((id) => NOT_WHILE_DISABLED.includes(id))
  )
}

/**
 * For classes that belong to no state of the catalog, so that no control edits
 * them: those of a pressed button, for example.
 */
export function otherState(name: string, look: StateLook): ComponentState {
  return { name, ids: [], ...NOTHING, ...look }
}

/** The names of the elements that get into this state. */
export function elementsIn(
  { on }: ComponentState,
  { elements, statesOn }: Pick<ComparedComponent, "elements" | "statesOn">
): ReadonlyArray<string> {
  return on ?? statesOn ?? Object.keys(elements).slice(0, 1)
}
