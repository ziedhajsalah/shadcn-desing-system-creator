import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { SHADOW_TOKEN_IDS } from "@/domain/catalog"
import type { ShadowTokenId } from "@/domain/catalog"
import { ChangedDot } from "@/editor/controls/changed-dot"
import { useSharedToken } from "@/editor/state/use-editable-value"
import { ShadowSample } from "./shadow-sample"

interface ShadowSizePickerProps {
  readonly value: ShadowTokenId
  readonly onChange: (size: ShadowTokenId) => void
}

/** Shows every size, and selects the one to edit. */
export function ShadowSizePicker({ value, onChange }: ShadowSizePickerProps) {
  return (
    <ToggleGroup
      aria-label="Shadow size"
      spacing={1}
      className="grid w-full grid-cols-4"
      value={[value]}
      onValueChange={([pressed]) => {
        // Nothing is pressed after a click on the current one. Keep it then.
        const size = SHADOW_TOKEN_IDS.find((id) => id === pressed)
        if (size) onChange(size)
      }}
    >
      {SHADOW_TOKEN_IDS.map((id) => (
        <SizeOption key={id} id={id} />
      ))}
    </ToggleGroup>
  )
}

function SizeOption({ id }: { readonly id: ShadowTokenId }) {
  const { value, isChanged } = useSharedToken(id)
  return (
    <ToggleGroupItem
      value={id}
      className="h-auto min-w-0 flex-col gap-1.5 p-1 pb-1.5 text-foreground/75 aria-pressed:bg-accent aria-pressed:text-foreground aria-pressed:inset-ring aria-pressed:inset-ring-input"
    >
      <ShadowSample value={value} />
      <span className="flex h-4 items-center gap-1.5 text-xs">
        {id.replace("shadow-", "")}
        {isChanged && <ChangedDot />}
      </span>
    </ToggleGroupItem>
  )
}
