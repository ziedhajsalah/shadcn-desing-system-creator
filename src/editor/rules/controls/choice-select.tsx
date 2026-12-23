import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import type { Choice, PropertyControlProps } from "./property-control"

interface ChoiceSelectProps<TId extends string> extends Pick<
  PropertyControlProps<TId>,
  "id" | "labelId" | "descriptionId" | "value"
> {
  readonly choices: ReadonlyArray<Choice<TId>>
  /** To show quietly while there is no value. */
  readonly placeholder: string
  readonly onChange: (id: TId) => void
}

/** Chooses one of a few values with names. */
export function ChoiceSelect<TId extends string>({
  id,
  labelId,
  descriptionId,
  choices,
  value,
  placeholder,
  onChange,
}: ChoiceSelectProps<TId>) {
  return (
    <Select<TId>
      items={choices.map((choice) => ({
        value: choice.id,
        label: (
          <span className="truncate">{choice.shortLabel ?? choice.label}</span>
        ),
      }))}
      value={value}
      onValueChange={(next) => {
        if (next !== null) onChange(next)
      }}
    >
      <SelectTrigger
        id={id}
        size="sm"
        aria-labelledby={labelId}
        aria-describedby={descriptionId}
        className={cn(
          "w-full min-w-0 text-xs",
          value === null && "border-dashed"
        )}
      >
        <SelectValue
          placeholder={<span className="truncate">{placeholder}</span>}
        />
      </SelectTrigger>
      <SelectContent
        alignItemWithTrigger={false}
        align="end"
        className="min-w-44"
      >
        {choices.map((choice) => (
          <SelectItem key={choice.id} value={choice.id}>
            <span className="flex-1">{choice.label}</span>
            {choice.hint && (
              <span className="self-center text-xs text-muted-foreground tabular-nums">
                {choice.hint}
              </span>
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
