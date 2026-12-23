import { findPart, nameOf } from "@/domain/find-part"
import { useDesignStore } from "@/editor/state/editor-context"
import type { CompileProblem } from "@/preview/preview-compiler"
import { ErrorNote } from "./error-note"

interface UnfinishedDesignProps {
  readonly problem: CompileProblem
  /** What there is only without the problem, such as "the install command". */
  readonly output: string
}

/** Something is wrong with the design, and has to be fixed first. */
export function UnfinishedDesign({ problem, output }: UnfinishedDesignProps) {
  const { catalog } = useDesignStore()
  const found = findPart(catalog, problem.ruleId)
  return (
    <ErrorNote>
      {found && `${nameOf(found)}: `}
      {problem.message} Fix this to get {output}.
    </ErrorNote>
  )
}
