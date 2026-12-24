import { editClassList } from "@/properties/class-list"
import type { ClassList } from "@/properties/class-list"
import { isCustom } from "@/properties/property-adapter"
import type {
  CustomValue,
  PropertyAdapter,
  StateCondition,
} from "@/properties/property-adapter"
import { listConditions, listModifiers, withOptional } from "./state-modifiers"
import {
  addClass,
  findStaying,
  formatUtilities,
  removeOwn,
  removeSources,
  replaceSources,
  replaceValues,
} from "./utility-edits"
import { joinUtility } from "./utility-parts"
import { findSources } from "./utility-sources"
import type { PropertyUtilities, Source, Sources } from "./utility-sources"
import type { ValueNotation } from "./value-notation"

export interface UtilityAdapterOptions<
  TValue,
  TKind extends string,
> extends PropertyUtilities {
  readonly id: string
  readonly label: string
  readonly kind: TKind
  readonly notation: ValueNotation<TValue>
  readonly isRare?: boolean
  /** Two utilities that together do the same as `utility`, such as "pl" and "pr". */
  readonly halves?: readonly [string, string]
}

export interface UtilityAdapter<
  TValue,
  TKind extends string,
> extends PropertyAdapter<TValue, TKind> {
  /**
   * Whether a new value in this state changes something else too, such as the
   * width of a part with `size-8`.
   */
  readonly changesRest: (classes: ClassList, state: StateCondition) => boolean
}

/**
 * An adapter for a property that Tailwind has a utility for. README.md says what
 * it does when several classes set the property.
 */
export function createUtilityAdapter<TValue, const TKind extends string>(
  options: UtilityAdapterOptions<TValue, TKind>
): UtilityAdapter<TValue, TKind> {
  const { id, label, kind, isRare, utility, notation, halves, shared } = options

  function toUtilities(value: TValue | CustomValue): string {
    if (isCustom(value)) return value.custom
    return joinUtility({ root: utility, value: notation.write(value) })
  }

  /** The value that all of them have. A custom one if they do not agree. */
  function readSources(sources: ReadonlyArray<Source>): TValue | CustomValue {
    const values = sources.map(({ parts }) => notation.read(parts.value))
    const texts = values.map((value) => value !== null && toUtilities(value))
    const [first = null] = values
    if (first !== null && new Set(texts).size === 1) return first

    const own = sources.map(({ parts, sets }) =>
      joinUtility(
        sets === "more" && !shared?.isRestTied
          ? { ...parts, root: utility }
          : parts
      )
    )
    return { custom: own.join(" ") }
  }

  /** The ones that win if the part is in this state. */
  function findDeciding(
    classes: ClassList,
    state: StateCondition
  ): Sources | null {
    for (const modifiers of listModifiers(state)) {
      const sources = findSources(classes, modifiers, options)
      if (sources) return sources
    }
    return null
  }

  /** Whether only some sides have a value, as in `border-t`. */
  function isOnSides({ deciding }: Sources): boolean {
    const roots = deciding.map(({ parts }) => parts.root)
    return (
      deciding.every(({ sets }) => sets === "one side") &&
      !halves?.every((half) => roots.includes(half))
    )
  }

  /** Whether the shared class gets the new value itself, as `size-8` does. */
  function isTied({ deciding }: Sources): boolean {
    return (
      shared?.isRestTied === true &&
      deciding.every(({ sets }) => sets === "more")
    )
  }

  function changesRest(classes: ClassList, state: StateCondition): boolean {
    for (const condition of listConditions(state)) {
      const sources = findDeciding(classes, condition)
      if (sources) return sources.rest === "tied"
    }
    return false
  }

  function replace(
    classes: ClassList,
    sources: Sources,
    value: TValue | CustomValue
  ): ClassList {
    if (!isCustom(value) && (isOnSides(sources) || isTied(sources))) {
      const text = notation.write(value)
      return editClassList(classes, replaceValues(sources, text))
    }
    const utilities = toUtilities(value)
    const staying = findStaying(sources)
    // Back to what a shared utility says anyway, so nothing has to be beside it.
    return staying.length > 0 && toUtilities(readSources(staying)) === utilities
      ? editClassList(classes, { changes: removeOwn(sources) })
      : editClassList(classes, replaceSources(sources, utilities))
  }

  /**
   * If the usual look needs an optional modifier to win, a new value does too. And
   * what is square in its usual look is square with the new value.
   */
  function add(
    classes: ClassList,
    state: StateCondition,
    value: TValue | CustomValue
  ): ClassList {
    const optional = state.optional.find((modifier) =>
      findSources(classes, [modifier], options)
    )
    const root =
      shared && changesRest(classes, state) ? shared.utility : utility
    const utilities = isCustom(value)
      ? value.custom
      : joinUtility({ root, value: notation.write(value) })
    const added = formatUtilities(utilities, {
      modifiers: withOptional(state, optional),
      important: "no",
    })
    return editClassList(classes, addClass(classes, added))
  }

  function remove(classes: ClassList, state: StateCondition): ClassList {
    const changes = listModifiers(state).flatMap((modifiers) => {
      const sources = findSources(classes, modifiers, options)
      return sources ? [...removeSources(sources, options)] : []
    })
    return editClassList(classes, { changes: new Map(changes) })
  }

  return {
    id,
    label,
    kind,
    isRare,
    changesRest,

    read: (classes, state) => {
      const sources = findDeciding(classes, state)
      return sources && readSources(sources.deciding)
    },

    write: (classes, state, value) => {
      if (value === null) return remove(classes, state)

      const sources = findDeciding(classes, state)
      if (!sources) return add(classes, state, value)

      const current = toUtilities(readSources(sources.deciding))
      if (current === toUtilities(value)) return classes
      return replace(classes, sources, value)
    },

    findShown: (classes, state) => {
      const sources = findDeciding(classes, state)
      if (!sources || isCustom(readSources(sources.deciding))) return []
      return sources.deciding.map(({ place }) => place)
    },
  }
}
