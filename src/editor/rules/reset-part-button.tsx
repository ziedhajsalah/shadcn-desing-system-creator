import { RotateCcwIcon } from "lucide-react"
import type { RuleId } from "@/domain/catalog"
import { hasRuleEdits, resetRules } from "@/domain/edit-design"
import { ActionButton } from "@/editor/controls/action-button"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"

/** Gives one part its starting classes back, in all states. */
export function ResetPartButton({ ruleId }: { readonly ruleId: RuleId }) {
  const store = useDesignStore()
  const isChanged = useDesign((design) => hasRuleEdits(design, [ruleId]))
  return (
    <ActionButton
      variant="outline"
      size="sm"
      className="w-full"
      disabled={!isChanged}
      onClick={() => store.edit(resetRules([ruleId]))}
    >
      <RotateCcwIcon data-icon="inline-start" />
      Reset this part
    </ActionButton>
  )
}
