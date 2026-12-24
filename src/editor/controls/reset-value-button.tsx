import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { EditableValue } from "@/editor/state/use-editable-value"
import { useKeepFocus } from "./use-keep-focus"

interface ResetValueButtonProps {
  /** What it resets, such as "Radius". */
  readonly label: string
  readonly editable: Pick<EditableValue, "isChanged" | "reset">
  /** The id of the control that shows the value. */
  readonly controlId: string
}

/** Goes back to the starting value. Only there when the value differs. */
export function ResetValueButton({
  label,
  editable: { isChanged, reset },
  controlId,
}: ResetValueButtonProps) {
  // It goes away when it is pressed, and also when undo does the same.
  const keepFocus = useKeepFocus(controlId)
  if (!isChanged) return null
  return (
    <Button
      ref={keepFocus}
      variant="ghost"
      size="icon-xs"
      className="text-muted-foreground"
      aria-label={`Reset ${label}`}
      title={`Reset ${label}`}
      onClick={reset}
    >
      <RotateCcwIcon />
    </Button>
  )
}
