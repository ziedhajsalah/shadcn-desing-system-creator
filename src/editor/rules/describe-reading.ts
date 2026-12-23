import { isCardSpacing } from "@/properties/card-spacing"
import { isCustom } from "@/properties/property-adapter"
import type { PropertyReading } from "./property-reading"

interface ReadingWords {
  /** One word for the place of the value, if there is none to show. */
  readonly short: string
  /** For screen readers, who do not see that a row is quiet. */
  readonly long: string
}

/** Says why a control is empty, or whose value it shows quietly. */
export function describeReading({
  value,
  inherited,
}: PropertyReading<unknown>): ReadingWords {
  if (isCardSpacing(value ?? inherited?.value)) {
    return {
      short: "Spacing",
      long: "Follows the spacing of the card. A new value replaces it.",
    }
  }
  if (isCustom(value)) {
    return {
      short: "Custom",
      long: `Set to ${value.custom}, which no control can show. A new value replaces it.`,
    }
  }
  if (value !== null) return { short: "", long: "" }
  switch (inherited?.from) {
    case "default":
      return {
        short: "Default",
        long: "Not set here. It looks as it does by default.",
      }
    case "light":
      return {
        short: "Light",
        long: "Not set for dark mode. It looks as in light mode.",
      }
    case "base":
      return { short: "Base", long: "Not set here. The value is from Base." }
    case undefined:
      return { short: "Not set", long: "Not set here." }
  }
}
