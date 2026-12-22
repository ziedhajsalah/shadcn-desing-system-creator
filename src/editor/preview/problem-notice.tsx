import { TriangleAlertIcon } from "lucide-react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { useGoToPart } from "@/editor/layout/use-go-to-part"
import { findPart, nameOf } from "@/editor/rules/find-part"
import { findSelectedPart } from "@/editor/rules/selected-part"
import { useDesignStore, useView } from "@/editor/state/editor-context"
import type { CompileProblem } from "@/preview/preview-compiler"
import { useCompileProblem } from "./compiled-design"

/**
 * Says what keeps the preview from showing the design, and where to fix it. It
 * lies over the preview, so that it is there whatever is selected, and so that
 * nothing moves when it comes and goes.
 */
export function ProblemNotice() {
  const { catalog } = useDesignStore()
  const goToPart = useGoToPart()
  const problem = useSettled(useCompileProblem())
  const found = problem && findPart(catalog, problem.ruleId)
  const isSelected = useView(
    ({ selection }) =>
      findSelectedPart(catalog, selection)?.part === found?.part
  )

  return (
    // Always there: screen readers only announce text that is added to it.
    <div role="alert" className="absolute inset-x-3 bottom-3">
      {problem && (
        <div className="mx-auto flex max-w-2xl items-start gap-2.5 rounded-lg border border-destructive/40 bg-popover p-3 text-sm shadow-lg">
          <TriangleAlertIcon
            aria-hidden
            className="mt-0.5 size-4 shrink-0 text-destructive"
          />
          <p className="max-h-32 min-w-0 flex-1 overflow-y-auto wrap-break-word">
            {found && (
              <strong className="font-medium">{nameOf(found)}: </strong>
            )}
            {problem.message} The preview still shows the last version that
            worked.
          </p>
          {found && !isSelected && (
            <Button variant="outline" size="sm" onClick={() => goToPart(found)}>
              Go to {found.part.label}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

/** In milliseconds: longer than between two keys, for most people. */
const TYPING_PAUSE = 400

/**
 * The problem, once it has not changed for a moment. While someone types a class
 * name, nearly every letter on the way is a problem of its own.
 */
function useSettled(problem: CompileProblem | null): CompileProblem | null {
  const [settled, setSettled] = useState(problem)
  useEffect(() => {
    const pause = problem ? TYPING_PAUSE : 0
    const timer = setTimeout(() => setSettled(problem), pause)
    return () => clearTimeout(timer)
  }, [problem])
  return problem && settled
}
