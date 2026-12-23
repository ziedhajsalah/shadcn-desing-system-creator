import { useRef } from "react"
import type { ComponentProps } from "react"
import { cn } from "./utils"
import { useArrivalFocus } from "./use-arrival-focus"

/** The title of a page, where the keyboard starts after a link within the app. */
export function PageTitle({ className, ...props }: ComponentProps<"h1">) {
  const title = useRef<HTMLHeadingElement>(null)
  useArrivalFocus(title)
  return (
    <h1
      ref={title}
      tabIndex={-1}
      className={cn(
        "rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
      {...props}
    />
  )
}
