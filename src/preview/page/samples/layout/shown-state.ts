/**
 * The attribute on a sample's element that says which state it shows. The state
 * can be read from it, so a click on the sample can also tell the state.
 *
 * A page cannot switch on `:hover` or `:focus`. So for "hover" and "focus" the
 * preview's CSS reacts to this attribute too: see `compiler/show-states.ts`.
 */
export const SHOWN_STATE = "data-shown-state"

/** What else the element needs, as in a real app. */
const STATE_PROPS = {
  default: {},
  // `<Card size="sm">` is small by itself.
  small: {},
  hover: {},
  focus: {},
  disabled: { disabled: true },
  invalid: { "aria-invalid": true },
  selected: {},
  // Base UI sets these on a button while its menu is open.
  open: {
    "aria-haspopup": "menu",
    "aria-expanded": true,
    "data-popup-open": "",
  },
} as const

export type ShownState = keyof typeof STATE_PROPS

/** The state that an element or the example around it shows, if any. */
export function shownStateOf(element: Element): ShownState | null {
  const state = element.closest(`[${SHOWN_STATE}]`)?.getAttribute(SHOWN_STATE)
  return state && Object.hasOwn(STATE_PROPS, state)
    ? (state as ShownState)
    : null
}

/** The props for an element that has to show a state, whatever the mouse does. */
export function showState(state: ShownState) {
  return { [SHOWN_STATE]: state, ...STATE_PROPS[state] }
}

/**
 * The same for a part that its component renders itself, such as the close button
 * of a dialog. Give the function to the component as its `ref`.
 */
export function showStateOf(slot: string, state: ShownState) {
  return (component: Element | null): void =>
    component
      ?.querySelector(`[data-slot="${slot}"]`)
      ?.setAttribute(SHOWN_STATE, state)
}
