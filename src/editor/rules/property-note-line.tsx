import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { useGoToPart } from "@/editor/layout/use-go-to-part"
import { useDesignStore } from "@/editor/state/editor-context"
import { findPart } from "@/domain/find-part"
import type { PropertyNote } from "./property-notes"

interface PropertyNoteLineProps {
  readonly goTo?: PropertyNote["goTo"]
  readonly children: ReactNode
}

/** Something to know about a property, below its control. */
export function PropertyNoteLine({ goTo, children }: PropertyNoteLineProps) {
  const { catalog } = useDesignStore()
  const goToPart = useGoToPart()
  const target = goTo && findPart(catalog, goTo.ruleId)
  return (
    <p className="text-xs text-muted-foreground">
      {children}
      {target && (
        <>
          {" "}
          <Button
            variant="link"
            className="h-auto p-0 text-xs underline"
            onClick={() => goToPart(target)}
          >
            {goTo.label}
          </Button>
        </>
      )}
    </p>
  )
}
