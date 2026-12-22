import { useId } from "react"
import { cssColorToHex } from "./css-color-to-hex"

interface PrimaryColorControlProps {
  /** Which of the two values this changes, such as "light". */
  readonly scheme: string
  readonly value: string
  readonly onChange: (value: string) => void
}

export function PrimaryColorControl({
  scheme,
  value,
  onChange,
}: PrimaryColorControlProps) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id}>Primary colour ({scheme})</label>
      <input
        id={id}
        type="color"
        className="h-8 w-16"
        value={cssColorToHex(value)}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}

interface RadiusControlProps {
  /** In rem, such as "0.625rem". */
  readonly value: string
  readonly onChange: (value: string) => void
}

export function RadiusControl({ value, onChange }: RadiusControlProps) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-4">
      <label htmlFor={id}>Radius</label>
      <input
        id={id}
        type="range"
        min={0}
        max={2}
        step={0.025}
        className="ml-auto"
        value={Number.parseFloat(value)}
        aria-valuetext={value}
        onChange={(event) => onChange(`${event.target.value}rem`)}
      />
      {/* Hidden from screen readers: the slider says its value itself. */}
      <span aria-hidden className="w-20 text-right">
        {value}
      </span>
    </div>
  )
}
