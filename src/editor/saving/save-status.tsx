import { useSaveState } from "./saving-context"

/**
 * Says whether the design is saved. `SaveNotice` says what to do if not.
 *
 * Every change is saved, so screen readers only hear about the first time and
 * when it works again after a problem. "Saved" after each step of a slider would
 * talk over everything else.
 */
export function SaveStatus() {
  const isSaved = useSaveState(({ problem, isStored }) => isStored && !problem)
  const text = useSaveState(({ problem, hasUnsavedEdits, isStored }) => {
    if (problem) return "Not saved"
    if (hasUnsavedEdits) return "Saving…"
    return isStored ? "Saved" : ""
  })
  return (
    <>
      <p className="min-w-14 shrink-0 text-xs text-muted-foreground">{text}</p>
      <p role="status" className="sr-only">
        {isSaved && "The design is saved in this browser."}
      </p>
    </>
  )
}
