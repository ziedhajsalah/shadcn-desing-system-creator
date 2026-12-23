import { RotateCcwIcon, XIcon } from "lucide-react"
import { flushSync } from "react-dom"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface RestoreButtonProps {
  /** What it is for, such as "Height". */
  readonly name: string
  /** Whether there is a value to remove. */
  readonly isSet: boolean
  readonly isChanged: boolean
  /** Gets the focus when this button goes. */
  readonly controlId: string
  readonly onRemove: () => void
  readonly onReset: () => void
}

/**
 * The one button of a property. It resets what was changed, and removes a value
 * that is as it was. So removing one turns it into the way back, and the focus
 * stays where it is. The arrow also marks what differs from the starting style.
 */
export function RestoreButton({
  name,
  isSet,
  isChanged,
  controlId,
  onRemove,
  onReset,
}: RestoreButtonProps) {
  if (!isSet && !isChanged) return null
  const label = `${isChanged ? "Reset" : "Remove"} ${name}`
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      className={cn(
        "col-start-3 row-start-1 text-muted-foreground",
        // Most rows have a value that nobody wants to remove.
        !isChanged &&
          "opacity-0 group-hover/line:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
      )}
      aria-label={label}
      title={label}
      onClick={({ currentTarget }) => {
        flushSync(isChanged ? onReset : onRemove)
        if (!currentTarget.isConnected) {
          document.getElementById(controlId)?.focus()
        }
      }}
    >
      {isChanged ? <RotateCcwIcon /> : <XIcon />}
    </Button>
  )
}
