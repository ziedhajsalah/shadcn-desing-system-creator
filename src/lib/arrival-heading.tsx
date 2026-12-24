import { useRef } from "react"
import type { ComponentProps } from "react"
import { cn } from "./utils"
import { useArrivalFocus } from "./use-arrival-focus"

interface ArrivalHeadingProps extends ComponentProps<"h1"> {
  readonly level: 1 | 2
  /** False when another heading of the page is the one to start at. */
  readonly isArrival?: boolean
}

/** A heading where the keyboard starts after a link within the app. */
export function ArrivalHeading({
  level,
  isArrival = true,
  className,
  ...props
}: ArrivalHeadingProps) {
  const heading = useRef<HTMLHeadingElement>(null)
  useArrivalFocus(heading, isArrival)
  const Heading = level === 1 ? "h1" : "h2"
  return (
    <Heading
      ref={heading}
      tabIndex={-1}
      className={cn(
        "rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
      {...props}
    />
  )
}
