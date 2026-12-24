import type { ReactNode } from "react"
import { AddSymbol } from "../../icons"

/** The names that shadcn gives the places of an icon beside a text. */
export const ICON_PLACES = ["inline-start", "inline-end"] as const

interface WithIconProps {
  readonly place: (typeof ICON_PLACES)[number]
  readonly children: string
}

/**
 * A text with an icon before or after it, for inside a button, a badge or a tab.
 * Those find the icon by its attribute, and make their padding smaller there.
 */
export function WithIcon({ place, children }: WithIconProps): ReactNode {
  const icon = <AddSymbol data-icon={place} />
  return place === "inline-start" ? (
    <>
      {icon}
      {children}
    </>
  ) : (
    <>
      {children}
      {icon}
    </>
  )
}
