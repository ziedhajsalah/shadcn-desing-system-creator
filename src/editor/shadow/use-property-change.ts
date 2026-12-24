import { useState } from "react"
import { formatShadow } from "@/domain/shadow/format-shadow"
import type { Shadow } from "@/domain/shadow/shadow"
import type { ShadowProperty } from "@/domain/shadow/shadow-properties"

interface PropertyChangeOptions {
  readonly shadow: Shadow
  readonly startShadow: Shadow
  readonly onChange: (shadow: Shadow) => void
}

type ChangeProperty = <TValue>(
  property: ShadowProperty<TValue>,
  value: TValue
) => void

interface LatestChange {
  readonly property: unknown
  /** The shadow before the first change in a row of the same property. */
  readonly before: Shadow
  readonly text: string
}

/**
 * Changes one property of a shadow at a time. At 0, all layers are the same. So
 * that a slider can go there and back without losing how they differed, each
 * change starts from the shadow that the slider found, not from its last step.
 */
export function usePropertyChange({
  shadow,
  startShadow,
  onChange,
}: PropertyChangeOptions): ChangeProperty {
  const [latest, setLatest] = useState<LatestChange | null>(null)

  return (property, value) => {
    const isNext =
      latest?.property === property && latest.text === formatShadow(shadow)
    const before = isNext ? latest.before : shadow
    const next = property.write(before, value, startShadow)
    setLatest({ property, before, text: formatShadow(next) })
    onChange(next)
  }
}
