import { TriangleAlertIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"

interface LeftOutNoticeProps {
  /** What the output lacks, such as "Fonts are not included." */
  readonly title: string
  readonly children: ReactNode
  /** The way to the output that has it. */
  readonly action: string
  readonly onAction: () => void
}

/** Says that an output lacks something that this design has. */
export function LeftOutNotice({
  title,
  children,
  action,
  onAction,
}: LeftOutNoticeProps) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border bg-muted/50 p-3">
      <TriangleAlertIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
      <div className="grid min-w-0 flex-1 gap-2">
        <p>
          <strong className="font-medium">{title}</strong> {children}
        </p>
        <Button
          variant="outline"
          size="sm"
          className="justify-self-start"
          onClick={onAction}
        >
          {action}
        </Button>
      </div>
    </div>
  )
}
