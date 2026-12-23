import type { RuleId, StateId } from "@/domain/catalog"
import type { ClassList } from "./class-list"
import { inDark } from "./property-adapter"
import type { PropertyAdapter, StateCondition } from "./property-adapter"

/** A state that a part of a component can be in. */
export interface PartState extends StateCondition {
  readonly id: StateId
}

/** The default state is always there, and always the first. */
type PartStates = readonly [PartState, ...ReadonlyArray<PartState>]

const DEFAULT = partState("default")
const HOVER = partState("hover", "hover")
const FOCUS = partState("focus", "focus-visible")
const DISABLED = partState("disabled", "disabled")
const INVALID = partState("invalid", "aria-invalid")
const EXPANDED = partState("open", "aria-expanded")
/** A card in its small size has an attribute, and its parts look at the card. */
const SMALL_CARD = partState("small", "data-[size=sm]")
const IN_SMALL_CARD = partState("small", "group-data-[size=sm]/card")

/**
 * Every element with more than a default state. The modifiers are the ones that
 * work there, which depends on the attributes that Base UI sets: its checkbox is no
 * `<input>`, for example, so `disabled:` does nothing on it.
 *
 * What is only there while it is open, such as a dialog, has no state for that. It
 * always looks like that.
 */
const STATES: Readonly<Record<string, PartStates | undefined>> = {
  "cn-button": [DEFAULT, HOVER, FOCUS, DISABLED, INVALID, EXPANDED],
  // `md:` has the size of the text, except on small screens.
  "cn-input": usually("md", [DEFAULT, HOVER, FOCUS, DISABLED, INVALID]),
  // In most variants, only a badge that is a link reacts to the pointer.
  "cn-badge": [DEFAULT, ...usually("[a]", [HOVER]), FOCUS, INVALID],
  "cn-card": [DEFAULT, SMALL_CARD],
  "cn-card-header": [DEFAULT, IN_SMALL_CARD],
  "cn-card-title": [DEFAULT, IN_SMALL_CARD],
  "cn-card-description": [DEFAULT, IN_SMALL_CARD],
  "cn-card-content": [DEFAULT, IN_SMALL_CARD],
  "cn-card-footer": [DEFAULT, IN_SMALL_CARD],
  "cn-select-trigger": usually("data-[size=default]", [
    DEFAULT,
    HOVER,
    FOCUS,
    DISABLED,
    INVALID,
    EXPANDED,
  ]),
  "cn-select-trigger-icon": [DEFAULT, partState("open", "data-popup-open")],
  // The pointer moves the focus, so "hover" would be the same as "focus".
  "cn-select-item": [
    DEFAULT,
    partState("focus", "focus"),
    partState("disabled", "data-disabled"),
    partState("selected", "aria-selected"),
  ],
  "cn-select-scroll-up-button": [DEFAULT, HOVER],
  "cn-select-scroll-down-button": [DEFAULT, HOVER],
  "cn-dialog-close": [DEFAULT, HOVER, FOCUS],
  "cn-tabs-list": usually("group-data-horizontal/tabs", [DEFAULT]),
  "cn-tabs-trigger": [
    DEFAULT,
    HOVER,
    FOCUS,
    partState("disabled", "aria-disabled"),
    ...usually("group-data-[variant=default]/tabs-list", [
      partState("selected", "data-active"),
    ]),
  ],
  "cn-tabs-content": [DEFAULT, FOCUS],
  "cn-checkbox": [
    DEFAULT,
    HOVER,
    FOCUS,
    partState("disabled", "data-disabled"),
    INVALID,
    partState("selected", "data-checked"),
  ],
  "cn-checkbox-indicator": [DEFAULT, partState("disabled", "data-disabled")],
}

/**
 * The states that the part of a rule can be in, the default one first. The rules
 * for the variants and sizes of an element have the states of that element.
 */
export function statesOf(ruleId: RuleId): PartStates {
  return STATES[ruleId.replace(/-(variant|size)-.+$/, "")] ?? [DEFAULT]
}

/**
 * Whether a property has a value of its own in dark mode. The default state counts
 * too: its dark value wins over what the other states say without `dark:`.
 */
export function hasDarkValue(
  { read }: Pick<PropertyAdapter<unknown>, "read">,
  classes: ClassList,
  current: PartState
): boolean {
  return [current, { ...current, modifiers: [] }].some(
    (state) => read(classes, inDark(state)) !== null
  )
}

function partState(
  id: StateId,
  ...modifiers: ReadonlyArray<string>
): PartState {
  return { id, modifiers, isDark: false, optional: [] }
}

/** For an element whose usual look can also have this modifier. */
function usually<const TStates extends ReadonlyArray<PartState>>(
  modifier: string,
  states: TStates
) {
  return states.map((one) => ({ ...one, optional: [modifier] })) as {
    readonly [TPlace in keyof TStates]: PartState
  }
}
