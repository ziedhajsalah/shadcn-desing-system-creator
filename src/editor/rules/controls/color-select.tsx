import {
  Combobox,
  ComboboxCollection,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxGroup,
  ComboboxInput,
  ComboboxItem,
  ComboboxLabel,
  ComboboxList,
  ComboboxTrigger,
} from "@/components/ui/combobox"
import { cn } from "@/lib/utils"
import type { ColorValue } from "@/properties/color"
import { COLOR_CHOICES, colorChoice, matchesColor } from "./color-choices"
import type { ColorChoice, ColorChoiceGroup } from "./color-choices"
import { ColorSwatch } from "./color-swatch"
import type { PropertyControlProps } from "./property-control"

interface ColorSelectProps extends Pick<
  PropertyControlProps<ColorValue>,
  | "id"
  | "labelId"
  | "descriptionId"
  | "value"
  | "inherited"
  | "emptyText"
  | "scheme"
> {
  readonly onChange: (color: ColorValue["color"]) => void
}

/** Chooses one of the theme's colours, by name. The list has a search field. */
export function ColorSelect({
  id,
  labelId,
  descriptionId,
  value,
  inherited,
  emptyText,
  scheme,
  onChange,
}: ColorSelectProps) {
  const shown = value ?? inherited
  const valueId = `${id}-value`
  const name = shown ? colorChoice(shown.color).label : emptyText
  return (
    <Combobox<ColorChoice>
      items={COLOR_CHOICES}
      value={value && colorChoice(value.color)}
      filter={matchesColor}
      autoHighlight
      onValueChange={(choice) => {
        if (choice) onChange(choice.id)
      }}
    >
      <ComboboxTrigger
        id={id}
        aria-labelledby={`${labelId} ${valueId}`}
        aria-describedby={descriptionId}
        title={name}
        className={cn(
          "flex h-7 w-full min-w-0 items-center gap-1.5 rounded-[min(var(--radius-md),10px)] border border-input pr-2 pl-1.5 text-left text-xs transition-colors outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          value === null && "border-dashed text-muted-foreground"
        )}
      >
        {shown && <ColorSwatch value={shown} scheme={scheme} />}
        <span id={valueId} className="flex-1 truncate">
          {name}
        </span>
      </ComboboxTrigger>
      <ComboboxContent align="end" className="w-64" aria-labelledby={labelId}>
        <ComboboxInput
          showTrigger={false}
          placeholder="Find a colour"
          aria-label="Find a colour"
        />
        <ComboboxEmpty>No colour has this name.</ComboboxEmpty>
        <ComboboxList>
          {(group: ColorChoiceGroup) => (
            <ComboboxGroup key={group.value} items={group.items}>
              <ComboboxLabel>{group.value}</ComboboxLabel>
              <ComboboxCollection>
                {(choice: ColorChoice) => (
                  <ComboboxItem key={choice.id} value={choice}>
                    <ColorSwatch
                      value={
                        choice.id === "transparent"
                          ? { color: choice.id }
                          : { color: choice.id, opacity: 100 }
                      }
                      scheme={scheme}
                    />
                    {choice.label}
                  </ComboboxItem>
                )}
              </ComboboxCollection>
            </ComboboxGroup>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
