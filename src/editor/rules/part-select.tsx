import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { CatalogPart, RuleId } from "@/domain/catalog"
import { hasRuleEdits } from "@/domain/edit-design"
import { ChangedDot } from "@/editor/controls/changed-dot"
import { useDesign } from "@/editor/state/editor-context"

interface PartSelectProps {
  /** For the label. */
  readonly id: string
  readonly parts: ReadonlyArray<CatalogPart>
  readonly value: RuleId
  readonly onChange: (ruleId: RuleId) => void
}

export function PartSelect({ id, parts, value, onChange }: PartSelectProps) {
  return (
    <Select
      items={parts.map(({ ruleId, label }) => ({ value: ruleId, label }))}
      value={value}
      onValueChange={(ruleId) => {
        if (ruleId) onChange(ruleId)
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {parts.map((part) => (
          <SelectItem key={part.ruleId} value={part.ruleId}>
            <PartLabel part={part} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function PartLabel({ part: { ruleId, label } }: { part: CatalogPart }) {
  const isChanged = useDesign((design) => hasRuleEdits(design, [ruleId]))
  return (
    <span className="flex items-center gap-2">
      {label}
      {isChanged && <ChangedDot />}
    </span>
  )
}
