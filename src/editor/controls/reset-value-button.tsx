import { RotateCcwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import type { EditableValue } from "@/editor/state/use-editable-value"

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
  if (!isChanged) return null
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      className="text-muted-foreground"
      aria-label={`Reset ${label}`}
      title={`Reset ${label}`}
      onClick={() => {
        reset()
        // This button goes away now, and the focus should not go with it.
        document.getElementById(controlId)?.focus()
      }}
    >
      <RotateCcwIcon />
    </Button>
  )
}
