/** The element around the controls for what is selected. */
export const INSPECTOR_ID = "inspector"

/** Moves the focus to the controls, so that the next Tab goes to the first one. */
export function focusControls(): void {
  document.getElementById(INSPECTOR_ID)?.focus()
}
