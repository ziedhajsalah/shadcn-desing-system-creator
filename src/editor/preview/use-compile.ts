import { useEffect, useState } from "react"
import type { ResolvedDesign } from "@/domain/resolve-design"
import type {
  CompileProblem,
  PreviewCompiler,
} from "@/preview/preview-compiler"
import type { ShownComponents } from "@/preview/protocol"

export interface CompiledDesign {
  /** For the last design that worked. Null until the first result. */
  readonly components: ShownComponents | null
  /** What is wrong with the current design, if anything. */
  readonly problem: CompileProblem | null
}

/** Keeps the components of the preview up to date with the design. */
export function useCompile(
  compiler: PreviewCompiler,
  design: ResolvedDesign
): CompiledDesign {
  const [components, setComponents] = useState<ShownComponents | null>(null)
  const [problem, setProblem] = useState<CompileProblem | null>(null)

  useEffect(() => {
    const { catalogVersion, iconLibrary } = design
    // No cleanup that drops the answer when the design changes again: the answers
    // come in order, and during a long drag each one shows some progress.
    void compiler.compile(design).then((outcome) => {
      if (outcome === "superseded") return
      if (outcome.ok) {
        const { css, rules } = outcome.value
        // The answer to an edit of the theme is often the same as the last one.
        // Then the preview has nothing to do.
        setComponents((latest) =>
          latest?.rules === rules &&
          latest.catalogVersion === catalogVersion &&
          latest.iconLibrary === iconLibrary
            ? latest
            : { catalogVersion, iconLibrary, css, rules }
        )
      }
      setProblem(outcome.ok ? null : outcome.error)
    })
  }, [compiler, design])

  return { components, problem }
}
