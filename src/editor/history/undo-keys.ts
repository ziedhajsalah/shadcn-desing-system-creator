/** Fields with an undo of their own in the browser. */
const TEXT_FIELD =
  "textarea, [contenteditable], input:not([type=range], [type=color], [type=checkbox], [type=radio], [type=button])"

/** What covers the design. The popover of a colour picker lies next to it. */
const MODAL =
  "[role=dialog]:not([data-slot=popover-content]), [role=alertdialog]"

interface UndoActions {
  readonly undo: () => void
  readonly redo: () => void
}

/**
 * Undoes and redoes with Ctrl+Z, Ctrl+Shift+Z and Ctrl+Y, or Cmd+Z and
 * Cmd+Shift+Z.
 *
 * While someone types in a text field, the keys belong to that field: the
 * browser takes back the typing bit by bit, and the design follows. The editor's
 * own undo would remove all of it at once, because it is one step. The field
 * keeps the keys until its text is committed, with Enter or by leaving it. A
 * field that only has the focus does not get them, so that undo works right
 * after a click in one.
 *
 * Returns a function that stops listening.
 */
export function listenForUndoKeys(
  page: Window,
  { undo, redo }: UndoActions
): () => void {
  /** The field with typing in it that is not committed yet. */
  let typedIn: EventTarget | null = null

  function onInput({ target }: Event) {
    typedIn = target
  }

  function onCommit() {
    typedIn = null
  }

  function onKeyDown(event: KeyboardEvent) {
    const action = undoActionOf(event)
    if (!action || event.defaultPrevented) return

    const focused = page.document.activeElement
    const isTyping = focused === typedIn && focused?.matches(TEXT_FIELD)
    // An open dialog covers the design, so nobody would see what changes.
    if (isTyping || focused?.closest(MODAL)) return

    // Also when there is nothing to undo. The browser would otherwise take back
    // typing in a field that was left long ago.
    event.preventDefault()
    if (action === "undo") undo()
    else redo()
  }

  page.addEventListener("input", onInput, true)
  page.addEventListener("change", onCommit, true)
  page.addEventListener("focusout", onCommit, true)
  page.addEventListener("keydown", onKeyDown)
  return () => {
    page.removeEventListener("input", onInput, true)
    page.removeEventListener("change", onCommit, true)
    page.removeEventListener("focusout", onCommit, true)
    page.removeEventListener("keydown", onKeyDown)
  }
}

type KeyPress = Pick<
  KeyboardEvent,
  "key" | "code" | "ctrlKey" | "metaKey" | "shiftKey" | "altKey"
>

export function undoActionOf(press: KeyPress): "undo" | "redo" | null {
  const { ctrlKey, metaKey, shiftKey, altKey } = press
  if (ctrlKey === metaKey || altKey) return null

  const letter = letterOf(press)
  if (letter === "z") return shiftKey ? "redo" : "undo"
  // Not Cmd+Y, which opens the history in browsers on a Mac.
  if (letter === "y" && ctrlKey && !shiftKey) return "redo"
  return null
}

/**
 * The letter on the key. Keyboards for scripts such as Arabic or Russian have no
 * Latin letters, so there the position of the key counts, as in other apps.
 */
function letterOf({ key, code }: KeyPress): string {
  const letter = /^[a-z]$/i.test(key) ? key : code.replace("Key", "")
  return letter.toLowerCase()
}
