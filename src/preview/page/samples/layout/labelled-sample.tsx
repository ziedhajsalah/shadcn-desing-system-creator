import type { ReactNode } from "react"

interface LabelledSampleProps {
  readonly label: string
  /** What tests and `install-test` find it by, such as "card/sm". */
  readonly name: string
  readonly className?: string
  readonly children: ReactNode
}

/** A sample that is too large for a table, with its name above it. */
export function LabelledSample({
  label,
  name,
  className,
  children,
}: LabelledSampleProps) {
  return (
    <div className={className}>
      <p className="pb-2 text-xs text-muted-foreground">{label}</p>
      <div data-sample={name}>{children}</div>
    </div>
  )
}
