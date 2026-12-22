import { useState } from "react"
import type { Result } from "@/domain/result"

interface TextDraftOptions<TValue> {
  /** The text of the current value. */
  readonly text: string
  readonly read: (text: string) => Result<TValue, { readonly message: string }>
  readonly onCommit: (value: TValue) => void
}

export interface TextDraft {
  /** For the field to show. */
  readonly text: string
  /** Why the finished text was not accepted. Null while someone types. */
  readonly problem: string | null
  readonly type: (text: string) => void
  /**
   * Reads the text. Left out, it is what was typed so far. Returns whether the
   * person is done, which they are not while the text has a problem.
   */
  readonly finish: (text?: string) => boolean
  readonly cancel: () => void
}

interface Draft {
  readonly text: string
  /** The text it was typed over. If that changes, the draft is out of date. */
  readonly replaces: string
  readonly isFinished: boolean
}

/**
 * For a text field that changes nothing until the person is done, because half a
 * value often means something else.
 */
export function useTextDraft<TValue>({
  text,
  read,
  onCommit,
}: TextDraftOptions<TValue>): TextDraft {
  const [latest, setDraft] = useState<Draft | null>(null)
  const draft = latest?.replaces === text ? latest : null

  function problemWith(typed: string): string | null {
    const value = read(typed)
    return value.ok ? null : value.error.message
  }

  return {
    text: draft?.text ?? text,
    problem: draft?.isFinished ? problemWith(draft.text) : null,
    type: (typed) =>
      setDraft({ text: typed, replaces: text, isFinished: false }),
    finish: (typed = draft?.text) => {
      if (typed === undefined) return true
      const value = read(typed)
      if (value.ok) onCommit(value.value)
      // An empty field goes back to the value.
      const isDone = value.ok || typed.trim() === ""
      setDraft(
        isDone ? null : { text: typed, replaces: text, isFinished: true }
      )
      return isDone
    },
    cancel: () => setDraft(null),
  }
}
