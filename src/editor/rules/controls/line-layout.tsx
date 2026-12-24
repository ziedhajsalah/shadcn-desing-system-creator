import type { ReactNode } from "react"
import { useKeepFocus } from "@/editor/controls/use-keep-focus"

/** The first line of a control, next to the label of the property. */
export function MainLine({ children }: { readonly children: ReactNode }) {
  return (
    <div className="col-start-2 row-start-1 flex h-7 min-w-0 items-center gap-2">
      {children}
    </div>
  )
}

interface SubLineProps {
  /** Quiet, because it is about a part of the value. */
  readonly label?: ReactNode
  readonly children: ReactNode
}

/** One more line of a control, such as the opacity of a colour. */
export function SubLine({ label, children }: SubLineProps) {
  return (
    <>
      {label && (
        <div className="col-start-1 flex h-7 items-center text-xs text-muted-foreground">
          {label}
        </div>
      )}
      <div className="col-start-2 flex min-h-7 min-w-0 items-center gap-2">
        {children}
      </div>
    </>
  )
}

interface OptionalLineProps {
  /** Gets the focus when this line goes while it has it. */
  readonly mainId: string
  readonly children: ReactNode
}

/** For a line that only some values have. Undo can take it away, for example. */
export function OptionalLine({ mainId, children }: OptionalLineProps) {
  const keepFocus = useKeepFocus(mainId)
  return (
    <div ref={keepFocus} className="contents">
      {children}
    </div>
  )
}
