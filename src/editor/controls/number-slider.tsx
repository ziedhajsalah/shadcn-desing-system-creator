import { Slider } from "@/components/ui/slider"
import { toRange } from "@/domain/number-range"
import { cn } from "@/lib/utils"
import { keySteps, unlessKeyboard } from "./number-control"
import type { NumberControlProps } from "./number-control"

interface NumberSliderProps extends NumberControlProps {
  readonly labelId: string
}

export function NumberSlider({
  labelId,
  value,
  range,
  onChange,
  onChangeEnd,
}: NumberSliderProps) {
  return (
    <Slider
      aria-labelledby={labelId}
      // A list, because the slider gets one thumb for each value in it.
      value={[value ?? range.min]}
      {...keySteps(range)}
      onValueChange={(next) => {
        const [first = range.min] = [next].flat()
        onChange(toRange(first, range))
      }}
      onValueCommitted={unlessKeyboard(onChangeEnd)}
      onKeyUp={onChangeEnd}
      // A line from the left would say that 0 is already half of something.
      className={cn(range.min < 0 && "[&_[data-slot=slider-range]]:hidden")}
    />
  )
}
