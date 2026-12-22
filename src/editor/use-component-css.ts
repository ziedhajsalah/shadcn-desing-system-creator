import { useEffect, useState } from "react"
import type { ResolvedDesign } from "@/domain/resolve-design"
import type {
  CompileProblem,
  PreviewCompiler,
} from "@/preview/preview-compiler"

export interface ComponentCss {
  /** The CSS of the last design that worked. Null until the first result. */
  readonly css: string | null
  /** What is wrong with the current design, if anything. */
  readonly problem: CompileProblem | null
}

/** Keeps the component CSS up to date with the design. */
export function useComponentCss(
  compiler: PreviewCompiler,
  design: ResolvedDesign
): ComponentCss {
  const [css, setCss] = useState<string | null>(null)
  const [problem, setProblem] = useState<CompileProblem | null>(null)

  useEffect(() => {
    // No cleanup that drops the answer when the design changes again: the answers
    // come in order, and during a long drag each one shows some progress.
    void compiler.compile(design).then((outcome) => {
      if (outcome === "superseded") return
      if (outcome.ok) setCss(outcome.value)
      setProblem(outcome.ok ? null : outcome.error)
    })
  }, [compiler, design])

  return { css, problem }
}
