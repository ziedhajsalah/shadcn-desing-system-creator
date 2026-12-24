import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { ChangedDot } from "./changed-dot"

interface Option<TId extends string> {
  readonly id: TId
  readonly label: string
  readonly isChanged?: boolean
}

interface SegmentedControlProps<TId extends string> {
  /** For screen readers. */
  readonly label: string
  readonly options: ReadonlyArray<Option<TId>>
  readonly value: TId
  readonly onChange: (value: TId) => void
}

/** A choice of one from a few. */
export function SegmentedControl<TId extends string>({
  label,
  options,
  value,
  onChange,
}: SegmentedControlProps<TId>) {
  return (
    <ToggleGroup
      aria-label={label}
      size="sm"
      spacing={0.5}
      className="max-w-full flex-wrap bg-muted p-0.5"
      value={[value]}
      onValueChange={([pressed]) => {
        // Nothing is pressed after a click on the current choice. Keep it then.
        const option = options.find(({ id }) => id === pressed)
        if (option) onChange(option.id)
      }}
    >
      {options.map(({ id, label: text, isChanged }) => (
        <ToggleGroupItem
          key={id}
          value={id}
          className="h-6 text-foreground/75 aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-sm aria-pressed:inset-ring aria-pressed:inset-ring-input"
        >
          {text}
          {isChanged && <ChangedDot />}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
