import { useId } from "react"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { readShadow } from "@/domain/shadow/read-shadow"
import type { Shadow } from "@/domain/shadow/shadow"
import { useTextDraft } from "@/editor/controls/use-text-draft"

interface ShadowTextFieldProps {
  readonly id: string
  readonly value: string
  readonly onCommit: (shadow: Shadow) => void
}

/** The shadow as CSS: for exact values, and to paste one from somewhere else. */
export function ShadowTextField({ id, value, onCommit }: ShadowTextFieldProps) {
  const descriptionId = useId()
  const draft = useTextDraft({ text: value, read: readPasted, onCommit })
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>CSS</Label>
      <Textarea
        id={id}
        className="font-mono text-xs/relaxed md:text-xs/relaxed"
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        value={draft.text}
        aria-invalid={draft.problem !== null}
        aria-describedby={descriptionId}
        onChange={({ currentTarget, nativeEvent }) => {
          // A pasted shadow is complete, so there is no need to wait for Enter.
          if (isPaste(nativeEvent)) draft.finish(currentTarget.value)
          else draft.type(currentTarget.value)
        }}
        onBlur={() => draft.finish()}
        onKeyDown={(event) => {
          if (event.key === "Escape") draft.cancel()
          if (event.key !== "Enter") return
          // Not a new line, which would mean nothing here.
          event.preventDefault()
          draft.finish()
        }}
      />
      <p id={descriptionId} className="text-xs text-muted-foreground">
        {draft.problem === null ? (
          "Paste any box-shadow here. If it has more than one layer, the controls change them all together."
        ) : (
          <span role="alert" className="wrap-anywhere text-destructive">
            {draft.problem}
          </span>
        )}
      </p>
    </div>
  )
}

/** Copying a line of CSS takes the property and the semicolon with it. */
function readPasted(text: string) {
  return readShadow(text.replace(/^\s*[\w-]+\s*:/, "").replace(/;\s*$/, ""))
}

function isPaste(event: Event): boolean {
  return (
    event instanceof InputEvent &&
    ["insertFromPaste", "insertFromDrop"].includes(event.inputType)
  )
}
