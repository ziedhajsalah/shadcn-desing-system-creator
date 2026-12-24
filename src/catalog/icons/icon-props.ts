import type { ComponentPropsWithoutRef } from "react"

/** What an icon can be given in every library. */
export interface IconProps extends Omit<
  ComponentPropsWithoutRef<"svg">,
  "strokeWidth"
> {
  readonly strokeWidth?: number
}
