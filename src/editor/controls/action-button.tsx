import type { ComponentProps } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/**
 * A button that can be unavailable. It can still have the focus then, because
 * many of these disable themselves: after the last undo there is nothing left to
 * undo, and the keyboard must not lose its place.
 */
export function ActionButton({
  className,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      focusableWhenDisabled
      className={cn(
        "aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
        // Half of it is left then, as much as around other buttons.
        "aria-disabled:focus-visible:ring-ring",
        className
      )}
      {...props}
    />
  )
}
