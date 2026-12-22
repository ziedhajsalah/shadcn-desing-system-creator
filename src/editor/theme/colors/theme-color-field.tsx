import type { ColorTokenId } from "@/domain/catalog"
import { ColorField } from "@/editor/color/color-field"
import { useColorToken, useEditGroup } from "@/editor/state/use-editable-value"
import type { ColorScheme } from "@/preview/protocol"

interface ThemeColorFieldProps {
  readonly scheme: ColorScheme
  readonly id: ColorTokenId
  readonly label: string
}

/** One theme colour in one mode. A drag in it renders no other field. */
export function ThemeColorField({ scheme, id, label }: ThemeColorFieldProps) {
  const color = useColorToken(scheme, id)
  const picking = useEditGroup()
  return (
    <ColorField
      id={colorFieldId(id)}
      label={label}
      variable={id}
      value={color.value}
      startingValue={color.startValue}
      onChange={(value) => color.change(value, picking)}
      onChangeEnd={picking.end}
    />
  )
}

/** The id of the text field, to move the focus to it. */
export function colorFieldId(id: ColorTokenId): string {
  return `color-${id}`
}
