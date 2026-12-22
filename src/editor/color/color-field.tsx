import { RotateCcwIcon } from "lucide-react"
import { useId, useRef, useState } from "react"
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
import { swatchBackground } from "./color-css"
import { ColorPicker } from "./color-picker"
import { ColorTextField } from "./color-text-field"
import { useChangeSeries } from "./use-change-series"

interface ColorFieldProps {
  readonly label: string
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
  value,
  startingValue,
  onChange,
  onChangeEnd,
}: ColorFieldProps) {
  const textFieldId = useId()
  const swatch = useRef<HTMLButtonElement>(null)
  const series = useChangeSeries({ value, onChange, onChangeEnd })
  const [picked, setPicked] = useState<Color | null>(null)

  // A text has no hue for a grey, and fewer decimals. Going on from the colour
  // in the picker keeps the other sliders still while one passes through grey.
  const isStillPicked = picked !== null && formatColor(picked) === value
  const color = isStillPicked ? picked : read(value, startingValue)

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex h-6 items-center justify-between">
        <Label htmlFor={textFieldId}>{label}</Label>
        {value !== startingValue && (
          <Button
            variant="ghost"
            size="icon-xs"
            aria-label={`Reset ${label}`}
            onClick={() => {
              series.change(startingValue)
              series.end()
              // This button is about to disappear, and the focus with it.
              swatch.current?.focus()
            }}
          >
            <RotateCcwIcon />
          </Button>
        )}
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
                ref={swatch}
                variant="outline"
                size="icon"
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
