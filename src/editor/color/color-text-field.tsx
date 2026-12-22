import { Input } from "@/components/ui/input"
import { formatColor } from "@/domain/color/format-color"
import { readColor } from "@/domain/color/read-color"
import { useTextDraft } from "@/editor/controls/use-text-draft"

interface ColorTextFieldProps {
  readonly id: string
  /** The id of text that describes the field. */
  readonly descriptionId?: string
  readonly value: string
  /** Called with a complete colour, never with text that is half typed. */
  readonly onCommit: (value: string) => void
}

/**
 * Takes any text that `readColor` knows. Typing changes nothing until Enter or
 * until the field loses focus, because the start of a colour is often a colour
 * too: `#1e40` on the way to `#1e40af` is a see-through green.
 */
export function ColorTextField({
  id,
  descriptionId,
  value,
  onCommit,
}: ColorTextFieldProps) {
  const draft = useTextDraft({
    text: value,
    read: readColor,
    onCommit: (color) => onCommit(formatColor(color)),
  })
  const problemId = `${id}-problem`

  function finish(field: HTMLInputElement, text?: string) {
    if (draft.finish(text)) endTyping(field)
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <Input
        id={id}
        value={draft.text}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        aria-invalid={draft.problem !== null}
        aria-describedby={draft.problem === null ? descriptionId : problemId}
        className="font-mono text-xs text-ellipsis md:text-xs"
        onFocus={(event) => event.currentTarget.select()}
        onChange={({ currentTarget, nativeEvent }) => {
          if (isPaste(nativeEvent)) finish(currentTarget, currentTarget.value)
          else draft.type(currentTarget.value)
        }}
        onBlur={() => draft.finish()}
        onKeyDown={({ key, currentTarget }) => {
          if (key === "Enter") finish(currentTarget)
          if (key === "Escape") {
            draft.cancel()
            endTyping(currentTarget)
          }
        }}
      />
      {draft.problem !== null && (
        <p
          id={problemId}
          role="alert"
          className="text-xs wrap-anywhere text-destructive"
        >
          {draft.problem}
        </p>
      )}
    </div>
  )
}

/**
 * Says what the browser says when someone leaves a field: the text is no longer
 * half typed. From then on, the undo keys are for the design.
 */
function endTyping(field: HTMLInputElement) {
  field.dispatchEvent(new Event("change", { bubbles: true }))
}

/** A pasted colour is complete, so there is no need to wait for Enter. */
function isPaste(event: Event): boolean {
  return (
    event instanceof InputEvent &&
    (event.inputType === "insertFromPaste" ||
      event.inputType === "insertFromDrop")
  )
}
