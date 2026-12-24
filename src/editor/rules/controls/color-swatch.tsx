import type { ColorTokenId } from "@/domain/catalog"
import { readColor } from "@/domain/color/read-color"
import { swatchBackground } from "@/editor/color/color-css"
import { useColorToken } from "@/editor/state/use-editable-value"
import type { ColorScheme } from "@/preview/protocol"
import type { ColorValue, FixedColor } from "@/properties/color"
import { isThemeColor } from "./color-choices"

interface ColorSwatchProps {
  readonly value: ColorValue
  readonly scheme: ColorScheme
}

const FIXED_CSS: Readonly<Record<FixedColor, string>> = {
  black: "#000",
  white: "#fff",
}

/** A line across, as in drawing apps. */
const NO_COLOR =
  "linear-gradient(to top right, #fff 45%, #dc2626 45% 55%, #fff 55%)"

/** A small sample of a colour, as it looks in this mode of the theme. */
export function ColorSwatch({ value, scheme }: ColorSwatchProps) {
  if (value.color === "transparent") return <Swatch background={NO_COLOR} />
  const { color, opacity } = value
  return isThemeColor(color) ? (
    <ThemeSwatch id={color} opacity={opacity} scheme={scheme} />
  ) : (
    <Swatch background={backgroundOf(FIXED_CSS[color], opacity)} />
  )
}

interface ThemeSwatchProps {
  readonly id: ColorTokenId
  readonly opacity: number
  readonly scheme: ColorScheme
}

function ThemeSwatch({ id, opacity, scheme }: ThemeSwatchProps) {
  const { value } = useColorToken(scheme, id)
  return <Swatch background={backgroundOf(value, opacity)} />
}

function Swatch({ background }: { readonly background: string | undefined }) {
  return (
    <span
      aria-hidden
      className="size-3.5 shrink-0 rounded-sm border border-foreground/20"
      style={{ background }}
    />
  )
}

/** Undefined for a colour that only a browser can read. */
function backgroundOf(text: string, opacity: number): string | undefined {
  const color = readColor(text)
  if (!color.ok) return undefined
  const alpha = (color.value.alpha * opacity) / 100
  return swatchBackground({ ...color.value, alpha })
}
