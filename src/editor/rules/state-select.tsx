import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { RuleId, StateId } from "@/domain/catalog"
import { ChangedDot } from "@/editor/controls/changed-dot"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import type { PartState } from "@/properties/states"
import { classesOf, startingClassesOf } from "./class-lists"
import { isStateChanged } from "./state-changes"
import { STATE_LABELS } from "./state-labels"

interface StateSelectProps {
  /** For the label. */
  readonly id: string
  readonly ruleId: RuleId
  readonly states: ReadonlyArray<PartState>
  readonly value: StateId
  readonly onChange: (stateId: StateId) => void
}

export function StateSelect({
  id,
  ruleId,
  states,
  value,
  onChange,
}: StateSelectProps) {
  return (
    <Select
      items={states.map((state) => ({
        value: state.id,
        label: STATE_LABELS[state.id],
      }))}
      value={value}
      onValueChange={(stateId) => {
        if (stateId) onChange(stateId)
      }}
    >
      <SelectTrigger id={id} className="w-full">
        <SelectValue />
      </SelectTrigger>
      <SelectContent alignItemWithTrigger={false}>
        {states.map((state) => (
          <SelectItem key={state.id} value={state.id}>
            <StateLabel ruleId={ruleId} state={state} />
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

interface StateLabelProps {
  readonly ruleId: RuleId
  readonly state: PartState
}

function StateLabel({ ruleId, state }: StateLabelProps) {
  const { catalog } = useDesignStore()
  const isChanged = useDesign((design) =>
    isStateChanged(
      classesOf(design, catalog, ruleId),
      startingClassesOf(design, catalog, ruleId),
      state
    )
  )
  return (
    <span className="flex items-center gap-2">
      {STATE_LABELS[state.id]}
      {isChanged && <ChangedDot />}
    </span>
  )
}
