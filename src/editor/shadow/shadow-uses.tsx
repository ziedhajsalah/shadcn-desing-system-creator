import type { ShadowTokenId } from "@/domain/catalog"
import { findRulesUsing } from "@/domain/find-rules-using"
import { resolveDesign } from "@/domain/resolve-design"
import { findPart } from "@/editor/rules/find-part"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"

/** Says which parts of the components have this shadow. */
export function ShadowUses({ id }: { readonly id: ShadowTokenId }) {
  const { catalog } = useDesignStore()
  // One text, so that this only renders again when the answer changes.
  const parts = useDesign((design) =>
    findRulesUsing(id, resolveDesign(design, catalog).rules)
      .map((ruleId) => findPart(catalog, ruleId))
      .filter((found) => found !== undefined)
      .map(({ component, part }) => `${component.label} (${part.label})`)
      .join(", ")
  )
  return (
    <p className="text-xs text-muted-foreground">
      {parts
        ? `Used by ${parts}.`
        : `No component uses it. It is for the class ${id} in your own code.`}
    </p>
  )
}
