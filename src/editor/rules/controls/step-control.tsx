import { ChoiceSelect } from "./choice-select"
import { MainLine } from "./line-layout"
import type { Choice, PropertyControlProps } from "./property-control"

interface StepControlProps<
  TId extends string,
> extends PropertyControlProps<TId> {
  readonly choices: ReadonlyArray<Choice<TId>>
}

/** For a value that is always one of the theme's steps. */
export function StepControl<TId extends string>({
  choices,
  inherited,
  emptyText,
  onChange,
  onChangeEnd,
  ...select
}: StepControlProps<TId>) {
  return (
    <MainLine>
      <ChoiceSelect
        {...select}
        choices={choices}
        placeholder={
          choices.find(({ id }) => id === inherited)?.label ?? emptyText
        }
        onChange={(id) => {
          onChange(id)
          onChangeEnd()
        }}
      />
    </MainLine>
  )
}
