import { useSaveState } from "./saving-context"

/** Says whether the design is saved. `SaveNotice` says what to do if not. */
export function SaveStatus() {
  const text = useSaveState(({ problem, hasUnsavedEdits, isStored }) => {
    if (problem) return "Not saved"
    if (hasUnsavedEdits) return "Saving…"
    return isStored ? "Saved" : ""
  })
  return (
    <p className="min-w-14 shrink-0 text-xs text-muted-foreground">{text}</p>
  )
}
