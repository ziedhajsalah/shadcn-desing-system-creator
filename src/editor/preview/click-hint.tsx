import { Button } from "@/components/ui/button"
import { useGoToPart } from "@/editor/layout/use-go-to-part"
import { nameOf } from "@/editor/rules/find-part"
import { STATE_LABELS } from "@/editor/rules/state-labels"
import { cn } from "@/lib/utils"
import type { ClickedPart } from "./use-click-to-select"

interface ClickHintProps {
  /** What a click has just selected. */
  readonly clicked: ClickedPart | undefined
}

/**
 * Says that the preview can be clicked, and to screen readers what a click has
 * selected. In a narrow window the controls are above the preview, often out of
 * sight, so there it has a button that goes to them.
 */
export function ClickHint({ clicked }: ClickHintProps) {
  const goToPart = useGoToPart()
  return (
    <div className="flex h-7 items-center">
      <p
        className={cn(
          "text-xs text-muted-foreground",
          clicked && "max-lg:hidden"
        )}
      >
        Click an element to edit it.
      </p>
      {clicked && (
        <Button
          variant="outline"
          size="sm"
          className="lg:hidden"
          onClick={() => goToPart(clicked)}
        >
          Go to {clicked.part.label}
        </Button>
      )}
      {/* Always there: screen readers only announce text that is added to it. */}
      <div role="status" className="sr-only">
        {clicked && `Selected: ${nameWithState(clicked)}`}
      </div>
    </div>
  )
}

/** Such as "Button, Variant outline, Hover". */
function nameWithState(clicked: ClickedPart): string {
  const { stateId } = clicked
  const state = stateId === "default" ? "" : `, ${STATE_LABELS[stateId]}`
  return nameOf(clicked) + state
}
