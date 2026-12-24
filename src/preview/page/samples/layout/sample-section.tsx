import { useId } from "react"
import type { ReactNode } from "react"

interface SampleSectionProps {
  readonly title: string
  /** What someone has to know to understand the samples. */
  readonly note?: string
  readonly children: ReactNode
}

/** The samples of one component. */
export function SampleSection({ title, note, children }: SampleSectionProps) {
  const id = useId()
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="font-medium">
        {title}
      </h2>
      {note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}
      <div className="mt-4 flex flex-wrap items-start gap-x-12 gap-y-8">
        {children}
      </div>
    </section>
  )
}
