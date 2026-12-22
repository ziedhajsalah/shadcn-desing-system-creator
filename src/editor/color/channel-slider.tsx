import { useId } from "react"
import type { CSSProperties } from "react"
import { Slider } from "@/components/ui/slider"

interface ChannelSliderProps {
  readonly label: string
  readonly value: number
  readonly max: number
  readonly step: number
  /** For Page Up, Page Down and Shift with an arrow key. */
  readonly largeStep: number
  /** How to write the value, both on the screen and for a screen reader. */
  readonly format: Intl.NumberFormatOptions
  /** A CSS `background` that shows what each position gives. */
  readonly track: string
  readonly onChange: (value: number) => void
  readonly onChangeEnd: () => void
}

const LOCALE = "en-GB"

/** One channel of a colour, from 0 to `max`. */
export function ChannelSlider({
  label,
  value,
  max,
  step,
  largeStep,
  format,
  track,
  onChange,
  onChangeEnd,
}: ChannelSliderProps) {
  const labelId = useId()
  const style: CSSProperties & { readonly "--track": string } = {
    "--track": track,
  }

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex justify-between text-xs">
        <span id={labelId} className="font-medium">
          {label}
        </span>
        {/* The slider announces the same text. */}
        <span aria-hidden className="text-muted-foreground tabular-nums">
          {new Intl.NumberFormat(LOCALE, format).format(value)}
        </span>
      </div>
      <Slider
        aria-labelledby={labelId}
        // With a plain number, shadcn's slider shows two thumbs.
        value={[value]}
        max={max}
        step={step}
        largeStep={largeStep}
        format={format}
        locale={LOCALE}
        onValueChange={(next) => {
          const [first] = Array.isArray(next) ? next : [next]
          if (first !== undefined) onChange(first)
        }}
        onValueCommitted={(_, { reason }) => {
          // A key that is held down commits many times. It ends at key up.
          if (reason !== "keyboard") onChangeEnd()
        }}
        onKeyUp={onChangeEnd}
        onBlur={onChangeEnd}
        style={style}
        // shadcn's thumb has a focus ring, but the focus is on the input inside.
        className="[&_[data-slot=slider-range]]:hidden [&_[data-slot=slider-thumb]]:has-focus-visible:ring-3 [&_[data-slot=slider-track]]:h-3 [&_[data-slot=slider-track]]:inset-ring [&_[data-slot=slider-track]]:inset-ring-foreground/15 [&_[data-slot=slider-track]]:[background:var(--track)]"
      />
    </div>
  )
}
