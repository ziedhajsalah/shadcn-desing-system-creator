import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { PopoverDescription } from "@/components/ui/popover"
import { MAX_CHROMA } from "@/domain/color/color"
import type { Color } from "@/domain/color/color"
import { clipToSrgb, fitsSrgb, toHex } from "@/domain/color/srgb"
import { ChannelSlider } from "./channel-slider"
import { HUE_TRACK, alphaTrack, chromaTrack, lightnessTrack } from "./color-css"

interface ColorPickerProps {
  readonly color: Color
  readonly onChange: (color: Color) => void
  readonly onChangeEnd: () => void
}

/**
 * Sliders for the four numbers of `oklch()`, written as in the text of the
 * colour. The browser's own picker has no opacity and knows only sRGB.
 */
export function ColorPicker({
  color,
  onChange,
  onChangeEnd,
}: ColorPickerProps) {
  return (
    <>
      <ChannelSlider
        label="Lightness"
        value={color.lightness}
        max={1}
        step={0.005}
        largeStep={0.05}
        format={{ maximumFractionDigits: 3 }}
        track={lightnessTrack(color)}
        onChange={(lightness) => onChange({ ...color, lightness })}
        onChangeEnd={onChangeEnd}
      />
      <ChannelSlider
        label="Chroma"
        value={color.chroma}
        max={MAX_CHROMA}
        step={0.002}
        largeStep={0.02}
        format={{ maximumFractionDigits: 3 }}
        track={chromaTrack(color)}
        onChange={(chroma) => onChange({ ...color, chroma })}
        onChangeEnd={onChangeEnd}
      />
      <ChannelSlider
        label="Hue"
        value={color.hue}
        max={360}
        step={1}
        largeStep={15}
        format={{
          style: "unit",
          unit: "degree",
          unitDisplay: "narrow",
          maximumFractionDigits: 1,
        }}
        track={HUE_TRACK}
        onChange={(hue) => onChange({ ...color, hue })}
        onChangeEnd={onChangeEnd}
      />
      <ChannelSlider
        label="Opacity"
        value={color.alpha}
        max={1}
        step={0.01}
        largeStep={0.1}
        format={{ style: "percent", maximumFractionDigits: 1 }}
        track={alphaTrack(color)}
        onChange={(alpha) => onChange({ ...color, alpha })}
        onChangeEnd={onChangeEnd}
      />
      <ScreenColor
        color={color}
        onUse={() => {
          onChange(clipToSrgb(color))
          onChangeEnd()
        }}
      />
    </>
  )
}

interface ScreenColorProps {
  readonly color: Color
  /** Replaces the colour with the one that the screen shows. */
  readonly onUse: () => void
}

/**
 * Says what an ordinary screen makes of the colour. The height is fixed, so the
 * sliders stay under the pointer when the text changes during a drag.
 */
function ScreenColor({ color, onUse }: ScreenColorProps) {
  const container = useRef<HTMLDivElement>(null)
  const hex = <span className="font-mono">{toHex(color)}</span>
  const isGrey = color.chroma === 0

  return (
    <div
      ref={container}
      tabIndex={-1}
      className="flex h-8 items-center justify-between gap-2 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {fitsSrgb(color) ? (
        <PopoverDescription className="text-xs">
          {hex}
          {isGrey && ". Grey: raise the chroma to see the hue."}
        </PopoverDescription>
      ) : (
        <>
          <PopoverDescription className="text-xs">
            Too vivid for many screens. They show {hex}.
          </PopoverDescription>
          <Button
            variant="outline"
            size="xs"
            onClick={() => {
              onUse()
              // This button is about to disappear, and the focus with it.
              container.current?.focus()
            }}
          >
            Use that
          </Button>
        </>
      )}
    </div>
  )
}
