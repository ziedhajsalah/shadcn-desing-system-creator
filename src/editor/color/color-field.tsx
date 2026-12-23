import { useId, useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { Color } from "@/domain/color/color"
import { formatColor } from "@/domain/color/format-color"
import { readColor } from "@/domain/color/read-color"
import { ResetValueButton } from "@/editor/controls/reset-value-button"
import { swatchBackground } from "./color-css"
import { ColorPicker } from "./color-picker"
import { ColorTextField } from "./color-text-field"
import { useChangeSeries } from "./use-change-series"

interface ColorFieldProps {
  readonly label: string
  /** The name of the CSS variable, for people who know or need it. */
  readonly variable?: string
  /** The id of the text field, for code that moves the focus there. */
  readonly id?: string
  /** A CSS colour, which `onChange` replaces. */
  readonly value: string
  /** What the reset button goes back to. */
  readonly startingValue: string
  /**
   * Called for every step of a drag, with text from `formatColor` or with the
   * starting value. The new `value` has to come back at once.
   */
  readonly onChange: (value: string) => void
  /** Called once after one or more changes that belong together. */
  readonly onChangeEnd: () => void
}

/** Edits one colour, with a picker and as text. */
export function ColorField({
  label,
  variable,
  id,
  value,
  startingValue,
  onChange,
  onChangeEnd,
}: ColorFieldProps) {
  const ownId = useId()
  const textFieldId = id ?? ownId
  const variableId = `${textFieldId}-variable`
  const series = useChangeSeries({ value, onChange, onChangeEnd })
  const [picked, setPicked] = useState<Color | null>(null)

  // A text has no hue for a grey, and fewer decimals. Going on from the colour
  // in the picker keeps the other sliders still while one passes through grey.
  const isStillPicked = picked !== null && formatColor(picked) === value
  const color = isStillPicked ? picked : read(value, startingValue)

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex min-h-6 items-center justify-between gap-2">
        <div className="grid min-w-0 gap-1">
          <Label htmlFor={textFieldId}>{label}</Label>
          {variable && (
            <code
              id={variableId}
              className="truncate text-xs text-muted-foreground"
            >
              {variable}
            </code>
          )}
        </div>
        <ResetValueButton
          label={label}
          editable={{
            isChanged: value !== startingValue,
            reset: () => {
              series.change(startingValue)
              series.end()
            },
          }}
          controlId={textFieldId}
        />
      </div>
      <div className="flex gap-2">
        <Popover
          onOpenChange={(isOpen) => {
            if (!isOpen) series.end()
          }}
        >
          <PopoverTrigger
            render={
              <Button
                variant="outline"
                size="icon"
                // Nothing else shows where the button is when the colour is white.
                className="border-input"
                aria-label={`${label}: open the colour picker`}
                style={{ background: swatchBackground(color) }}
              />
            }
          />
          <PopoverContent align="start">
            <PopoverTitle>{label}</PopoverTitle>
            <ColorPicker
              color={color}
              onChange={(next) => {
                setPicked(next)
                series.change(formatColor(next))
              }}
              onChangeEnd={series.end}
            />
          </PopoverContent>
        </Popover>
        <ColorTextField
          id={textFieldId}
          descriptionId={variable && variableId}
          value={value}
          onCommit={(next) => {
            series.change(next)
            series.end()
          }}
        />
      </div>
    </div>
  )
}

const BLACK: Color = { lightness: 0, chroma: 0, hue: 0, alpha: 1 }

/** The first text that is a colour. */
function read(...texts: ReadonlyArray<string>): Color {
  for (const text of texts) {
    const color = readColor(text)
    if (color.ok) return color.value
  }
  return BLACK
}
