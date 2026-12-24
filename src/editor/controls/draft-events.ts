import type { ChangeEvent, KeyboardEvent } from "react"
import type { TextDraft } from "./use-text-draft"

type TextField = HTMLInputElement | HTMLTextAreaElement

/**
 * What a text field with a draft does with its events. The person is done after
 * Enter or a paste, or when they leave the field. Escape forgets what they typed.
 */
export function draftEvents(draft: TextDraft) {
  function finish(field: TextField, text?: string) {
    if (draft.finish(text)) endTyping(field)
  }

  return {
    onChange: ({ currentTarget, nativeEvent }: ChangeEvent<TextField>) => {
      // What was pasted is complete, so there is no need to wait for Enter.
      if (isPaste(nativeEvent)) finish(currentTarget, currentTarget.value)
      else draft.type(currentTarget.value)
    },
    onBlur: () => void draft.finish(),
    onKeyDown: (event: KeyboardEvent<TextField>) => {
      if (event.key === "Enter") {
        // Not a new line in a field with more than one.
        event.preventDefault()
        finish(event.currentTarget)
      }
      if (event.key === "Escape") {
        draft.cancel()
        endTyping(event.currentTarget)
      }
    },
  }
}

/**
 * Says what the browser says when someone leaves a field: the text is no longer
 * half typed. From then on, the undo keys are for the design.
 */
export function endTyping(field: TextField) {
  field.dispatchEvent(new Event("change", { bubbles: true }))
}

function isPaste(event: Event): boolean {
  return (
    event instanceof InputEvent &&
    ["insertFromPaste", "insertFromDrop"].includes(event.inputType)
  )
}
