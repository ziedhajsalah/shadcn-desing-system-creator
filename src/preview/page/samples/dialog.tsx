import { Button } from "@/catalog/2026-12/preview/button"
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/catalog/2026-12/preview/dialog"
import { HeldDialog } from "./layout/held-dialog"
import { LabelledSample } from "./layout/labelled-sample"
import { SampleSection } from "./layout/sample-section"
import { showStateOf } from "./layout/shown-state"
import type { ShownState } from "./layout/shown-state"

/** The other states of the close button. No other part of a dialog has any. */
const CLOSE_STATES = [
  "hover",
  "focus",
] as const satisfies ReadonlyArray<ShownState>

/** Dialog, held open. The text in each part is the part's name in the editor. */
export function DialogSample() {
  return (
    <SampleSection title="Dialog">
      <LabelledSample label="Open" name="dialog/open" className="w-full">
        <HeldDialog
          ref={showStateOf("dialog-close", "default")}
          className="h-80"
        >
          <DialogHeader>
            <DialogTitle>Title</DialogTitle>
            <DialogDescription>
              Description, with <a href="#dialog">a link</a>
            </DialogDescription>
          </DialogHeader>
          <p>Content</p>
          <DialogFooter>
            <Button variant="outline">Cancel</Button>
            <Button>Save</Button>
          </DialogFooter>
        </HeldDialog>
      </LabelledSample>
      {CLOSE_STATES.map((state) => (
        <LabelledSample
          key={state}
          label={`Close button, ${state}`}
          name={`dialog/close/${state}`}
          // Wide enough for a dialog with room beside it.
          className="min-w-[min(28rem,100%)] flex-1"
        >
          <HeldDialog ref={showStateOf("dialog-close", state)} className="h-40">
            <DialogHeader>
              <DialogTitle>Title</DialogTitle>
              <DialogDescription>Description</DialogDescription>
            </DialogHeader>
          </HeldDialog>
        </LabelledSample>
      ))}
    </SampleSection>
  )
}
