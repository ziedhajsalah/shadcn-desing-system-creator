import { PIXELS } from "@/editor/controls/number-control"
import type { FontSize } from "@/properties/font-size"
import {
  fontSizeToPixels,
  pixelsToFontSize,
} from "@/properties/font-size-pixels"
import { readPixels } from "../read-number"
import { SubLine } from "./line-layout"
import { NumberLine } from "./number-line"
import type { PropertyControlProps } from "./property-control"

/** Pixels, although most are steps by name: people know a font size as "14". */
export function FontSizeControl({
  value,
  inherited,
  onChange,
  ...line
}: PropertyControlProps<FontSize>) {
  const lineHeight = (value ?? inherited)?.lineHeight ?? null
  return (
    <>
      <NumberLine
        {...line}
        unit={PIXELS}
        value={value && fontSizeToPixels(value)}
        inherited={inherited && fontSizeToPixels(inherited)}
        sliderRange={{ min: 8, max: 48, step: 1 }}
        fieldRange={{ min: 1, max: 200, step: 1 }}
        read={readPixels}
        onChange={(pixels) =>
          onChange(
            pixels === null ? null : pixelsToFontSize(pixels, lineHeight)
          )
        }
      />
      {/* No other control shows it, and it stays when the size changes. */}
      {value && value.lineHeight !== null && (
        <SubLine>
          <span className="truncate text-xs text-muted-foreground">
            Line height <code>{value.lineHeight}</code>
          </span>
        </SubLine>
      )}
    </>
  )
}
