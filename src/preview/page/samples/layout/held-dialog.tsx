import type { ReactNode, Ref } from "react"
import {
  Dialog,
  DialogContent,
  DialogPortal,
} from "@/catalog/2026-12/preview/dialog"
import { PopupPlace } from "./held-open"
import { stayAsItIs } from "./stay-as-it-is"

interface HeldDialogProps {
  /** Gets the dialog itself. */
  readonly ref?: Ref<HTMLDivElement>
  /** Has to give the box a height. */
  readonly className: string
  readonly children: ReactNode
}

/**
 * A dialog that is always open, in a box that stands for the window of an app. It
 * leaves the rest of the page alone: it never takes the focus, the page can still
 * scroll, and its overlay covers only the box.
 */
export function HeldDialog({ ref, className, children }: HeldDialogProps) {
  return (
    // With "contain", elements that are fixed to the window are fixed to the box.
    <PopupPlace className={`rounded-lg border contain-content ${className}`}>
      {(box) => (
        <>
          <PageBehind />
          <Dialog open modal={false} onOpenChange={stayAsItIs}>
            {/* DialogContent has its own portal, which goes into this one. */}
            <DialogPortal container={box}>
              <DialogContent ref={ref} initialFocus={false} finalFocus={false}>
                {children}
              </DialogContent>
            </DialogPortal>
          </Dialog>
        </>
      )}
    </PopupPlace>
  )
}

/** Something for the overlay to cover, or nobody could see its blur. */
function PageBehind() {
  return (
    <div aria-hidden="true" className="grid gap-4 p-4">
      <div className="h-6 w-1/3 rounded-md bg-foreground/70" />
      {["w-full", "w-11/12", "w-4/5", "w-full", "w-2/3"].map((width, index) => (
        <div
          key={index}
          className={`h-3 rounded-md bg-foreground/30 ${width}`}
        />
      ))}
    </div>
  )
}
