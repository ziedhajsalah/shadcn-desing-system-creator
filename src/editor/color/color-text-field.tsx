import { useState } from "react"
import { Input } from "@/components/ui/input"
import { formatColor } from "@/domain/color/format-color"
import { readColor } from "@/domain/color/read-color"

interface ColorTextFieldProps {
  readonly id: string
  /** The id of text that describes the field. */
  readonly descriptionId?: string
  readonly value: string
  /** Called with a complete colour, never with text that is half typed. */
  readonly onCommit: (value: string) => void
}

interface Draft {
  readonly text: string
  /** The value it was typed over. If that changes, the draft is out of date. */
  readonly replaces: string
  readonly isFinished: boolean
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
  const [latestDraft, setDraft] = useState<Draft | null>(null)
  const draft = latestDraft?.replaces === value ? latestDraft : null
  const problem = draft?.isFinished ? problemWith(draft.text) : null
  const problemId = `${id}-problem`

  function finish(text: string, field: HTMLInputElement) {
    const color = readColor(text)
    if (color.ok) {
      setDraft(null)
      onCommit(formatColor(color.value))
      endTyping(field)
    } else if (text.trim() === "") {
      setDraft(null)
      endTyping(field)
    } else {
      setDraft({ text, replaces: value, isFinished: true })
    }
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <Input
        id={id}
        value={draft?.text ?? value}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="off"
        aria-invalid={problem !== null}
        aria-describedby={problem === null ? descriptionId : problemId}
        className="font-mono text-xs text-ellipsis md:text-xs"
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => {
          const field = event.currentTarget
          const text = field.value
          if (isPaste(event.nativeEvent)) finish(text, field)
          else setDraft({ text, replaces: value, isFinished: false })
        }}
        onBlur={({ currentTarget }) => {
          if (draft) finish(draft.text, currentTarget)
        }}
        onKeyDown={({ key, currentTarget }) => {
          if (!draft) return
          if (key === "Enter") finish(draft.text, currentTarget)
          if (key === "Escape") {
            setDraft(null)
            endTyping(currentTarget)
          }
        }}
      />
      {problem !== null && (
        <p
          id={problemId}
          role="alert"
          className="text-xs wrap-anywhere text-destructive"
        >
          {problem}
        </p>
      )}
    </div>
  )
}

function problemWith(text: string): string | null {
  const color = readColor(text)
  return color.ok ? null : color.error.message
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
