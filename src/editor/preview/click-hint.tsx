import { Button } from "@/components/ui/button"
import { useGoToPart } from "@/editor/layout/use-go-to-part"
import { nameOf } from "@/editor/rules/find-part"
import type { FoundPart } from "@/editor/rules/find-part"
import { cn } from "@/lib/utils"

interface ClickHintProps {
  /** The part that a click has just selected. */
  readonly clickedPart: FoundPart | undefined
}

/**
 * Says that the preview can be clicked, and to screen readers what a click has
 * selected. In a narrow window the controls are above the preview, often out of
 * sight, so there it has a button that goes to them.
 */
export function ClickHint({ clickedPart }: ClickHintProps) {
  const goToPart = useGoToPart()
  return (
    <div className="flex h-7 items-center">
      <p
        className={cn(
          "text-xs text-muted-foreground",
          clickedPart && "max-lg:hidden"
        )}
      >
        Click an element to edit it.
      </p>
      {clickedPart && (
        <Button
          variant="outline"
          size="sm"
          className="lg:hidden"
          onClick={() => goToPart(clickedPart)}
        >
          Go to {clickedPart.part.label}
        </Button>
      )}
      {/* Always there: screen readers only announce text that is added to it. */}
      <div role="status" className="sr-only">
        {clickedPart && `Selected: ${nameOf(clickedPart)}`}
      </div>
    </div>
  )
}
