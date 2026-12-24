import { ChevronRightIcon, TriangleAlertIcon } from "lucide-react"
import { useMemo } from "react"
import type { ReactNode } from "react"
import { findContrastWarnings } from "@/domain/color/contrast-warnings"
import type {
  ContrastWarning,
  ContrastWarnings,
} from "@/domain/color/contrast-warnings"
import { startingStyle } from "@/domain/starting-style"
import { useResolvedDesign } from "@/editor/preview/compiled-design"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { useSettled } from "@/editor/state/use-settled"
import { ContrastWarningItem } from "./contrast-warning-item"
import type { GoToColor } from "./contrast-warning-item"
import { summaryOf } from "./describe-contrast"

/** In milliseconds. People stop for a moment during a drag, to look. */
const DRAG_PAUSE = 1000

/**
 * Text that is hard to read, in light and in dark, whichever is on screen. What
 * comes from the starting style is folded, because it is nobody's mistake here.
 */
export function ContrastReport({
  onGoToColor,
}: {
  readonly onGoToColor: GoToColor
}) {
  const { own, fromStart } = useContrastWarnings()
  const summary = summaryOf(own)
  return (
    <>
      <div role="status" className="sr-only">
        {useSettled(summary, DRAG_PAUSE)}
      </div>
      {summary && (
        <Fold
          isOpen
          summary={
            <>
              <TriangleAlertIcon
                aria-hidden
                className="size-4 shrink-0 text-amber-600"
              />
              <span className="font-medium">{summary}</span>
            </>
          }
        >
          <WarningList warnings={own} onGoToColor={onGoToColor} />
        </Fold>
      )}
      {fromStart.length > 0 && (
        <Fold
          summary={
            <span className="text-xs text-muted-foreground">
              Low contrast in shadcn&apos;s own colours: {fromStart.length}
            </span>
          }
        >
          <WarningList warnings={fromStart} onGoToColor={onGoToColor} />
        </Fold>
      )}
    </>
  )
}

function useContrastWarnings(): ContrastWarnings {
  const { catalog } = useDesignStore()
  const { tokens } = useResolvedDesign()
  const start = useDesign((design) => startingStyle(design, catalog))
  return useMemo(
    () => findContrastWarnings(tokens, start.tokens, start.id),
    [tokens, start]
  )
}

interface FoldProps {
  readonly summary: ReactNode
  /** Whether it is open at first. */
  readonly isOpen?: boolean
  readonly children: ReactNode
}

function Fold({ summary, isOpen, children }: FoldProps) {
  return (
    <details open={isOpen} className="group/fold [details+&]:border-t">
      <summary className="flex min-h-9 cursor-pointer list-none items-center gap-2 px-4 outline-none hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset">
        {summary}
        <ChevronRightIcon
          aria-hidden
          className="ml-auto size-4 shrink-0 text-muted-foreground group-open/fold:rotate-90"
        />
      </summary>
      {children}
    </details>
  )
}

function WarningList({
  warnings,
  onGoToColor,
}: {
  readonly warnings: ReadonlyArray<ContrastWarning>
  readonly onGoToColor: GoToColor
}) {
  return (
    <ul className="grid max-h-32 gap-3 overflow-y-auto px-4 pb-3 lg:max-h-44">
      {warnings.map((warning) => (
        <ContrastWarningItem
          key={`${warning.scheme} ${warning.text}`}
          warning={warning}
          onGoToColor={onGoToColor}
        />
      ))}
    </ul>
  )
}
