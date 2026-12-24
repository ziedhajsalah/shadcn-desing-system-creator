import type { ComponentProps } from "react"
import { ArrivalHeading } from "./arrival-heading"

/** The title of a page, where the keyboard starts after a link within the app. */
export function PageTitle(
  props: Omit<ComponentProps<typeof ArrivalHeading>, "level">
) {
  return <ArrivalHeading level={1} {...props} />
}
