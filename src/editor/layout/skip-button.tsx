import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { focusControls } from "./controls-focus"

interface SkipButtonProps {
  readonly className?: string
  readonly children: ReactNode
}

/**
 * Takes the keyboard straight to the controls. It only shows while it has the
 * focus. The element around it has to be `relative`.
 */
export function SkipButton({ className, ...props }: SkipButtonProps) {
  return (
    <button
      type="button"
      className={cn(
        "sr-only z-10 rounded-md bg-background text-sm font-medium text-foreground outline-none focus:not-sr-only focus:absolute focus:ring-3 focus:ring-ring/50",
        className
      )}
      onClick={focusControls}
      {...props}
    />
  )
}
