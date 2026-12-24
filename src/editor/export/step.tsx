import type { ReactNode } from "react"

interface StepProps {
  readonly title: string
  readonly children: ReactNode
}

/** A step without text to copy. It looks like the ones that have some. */
export function Step({ title, children }: StepProps) {
  return (
    <div className="grid gap-2">
      <h3 className="leading-none font-medium">{title}</h3>
      <p className="text-muted-foreground">{children}</p>
    </div>
  )
}
