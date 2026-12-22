import { useState } from "react"
import { Input } from "@/components/ui/input"
import { formatColor } from "@/domain/color/format-color"
import { readColor } from "@/domain/color/read-color"

interface ColorTextFieldProps {
  readonly id: string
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
export function ColorTextField({ id, value, onCommit }: ColorTextFieldProps) {
  const [latestDraft, setDraft] = useState<Draft | null>(null)
  const draft = latestDraft?.replaces === value ? latestDraft : null
  const problem = draft?.isFinished ? problemWith(draft.text) : null
  const problemId = `${id}-problem`

  function finish(text: string) {
    const color = readColor(text)
    if (color.ok) {
      setDraft(null)
      onCommit(formatColor(color.value))
    } else if (text.trim() === "") {
      setDraft(null)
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
        aria-describedby={problem === null ? undefined : problemId}
        className="font-mono text-xs text-ellipsis md:text-xs"
        onFocus={(event) => event.currentTarget.select()}
        onChange={(event) => {
          const text = event.currentTarget.value
          if (isPaste(event.nativeEvent)) finish(text)
          else setDraft({ text, replaces: value, isFinished: false })
        }}
        onBlur={() => {
          if (draft) finish(draft.text)
        }}
        onKeyDown={(event) => {
          if (!draft) return
          if (event.key === "Enter") finish(draft.text)
          if (event.key === "Escape") setDraft(null)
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

/** A pasted colour is complete, so there is no need to wait for Enter. */
function isPaste(event: Event): boolean {
  return (
    event instanceof InputEvent &&
    (event.inputType === "insertFromPaste" ||
      event.inputType === "insertFromDrop")
  )
}
