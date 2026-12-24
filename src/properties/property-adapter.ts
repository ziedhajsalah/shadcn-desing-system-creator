import type { ClassList } from "./class-list"

/**
 * Reads and writes one visual property in a rule's class list, in one state at a
 * time.
 */
export interface PropertyAdapter<TValue, TKind extends string = string> {
  readonly id: string
  /** Its name for people, such as "Height". */
  readonly label: string
  /** What its values are, and so which control it needs. */
  readonly kind: TKind
  /** Whether few parts have it. The panel offers it only for those: see `isOffered`. */
  readonly isRare?: boolean
  /** Null if the list says nothing about the property in this state. */
  readonly read: (
    classes: ClassList,
    state: StateCondition
  ) => TValue | CustomValue | null
  /**
   * Changes the property in this state only. Null removes it. Then the part looks
   * as in the default state, and in dark mode as in light mode. In the default
   * state, the other rules of the component decide, or the browser.
   */
  readonly write: (
    classes: ClassList,
    state: StateCondition,
    value: TValue | CustomValue | null
  ) => ClassList
  /**
   * The classes that a control for this property shows completely, as their places
   * in the list. "Other classes" leaves them out.
   */
  readonly findShown: (
    classes: ClassList,
    state: StateCondition
  ) => ReadonlyArray<number>
}

/**
 * A value that is there, but that no control can show, such as `h-fit` or a
 * padding that is different on each side.
 */
export interface CustomValue {
  /** The classes that say so, without modifiers, such as "pr-2 pl-2.5". */
  readonly custom: string
}

export function isCustom(value: unknown): value is CustomValue {
  return typeof value === "object" && value !== null && "custom" in value
}

/** Which modifiers a class has when it is about a state. */
export interface StateCondition {
  /** Such as ["hover"]. None for the default state. */
  readonly modifiers: ReadonlyArray<string>
  /** Whether it is about dark mode only. */
  readonly isDark: boolean
  /**
   * Modifiers that a class can have as well and still be about this state. Some
   * styles use one for the usual look of a part, such as `data-[size=default]`.
   * A class that has one wins over a class without.
   */
  readonly optional: ReadonlyArray<string>
}

/** The same state in dark mode. A rule has classes for it only where it needs to. */
export function inDark<TState extends StateCondition>(state: TState): TState {
  return { ...state, isDark: true }
}
