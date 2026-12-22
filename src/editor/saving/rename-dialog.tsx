import { useId, useState } from "react"
import type { ComponentProps, SubmitEvent } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { readDesignName } from "@/domain/design-name"
import { rename } from "@/domain/edit-design"
import { useDesignStore } from "@/editor/state/editor-context"

interface RenameDialogProps extends Pick<
  ComponentProps<typeof DialogContent>,
  "finalFocus"
> {
  readonly isOpen: boolean
  readonly onClose: () => void
}

export function RenameDialog({
  isOpen,
  onClose,
  finalFocus,
}: RenameDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent finalFocus={finalFocus}>
        <DialogHeader>
          <DialogTitle>Rename design</DialogTitle>
        </DialogHeader>
        <NameForm onDone={onClose} />
      </DialogContent>
    </Dialog>
  )
}

/** Only exists while the dialog is open, so it starts with the current name. */
function NameForm({ onDone }: { readonly onDone: () => void }) {
  const id = useId()
  const store = useDesignStore()
  const [text, setText] = useState(store.getState().design.name)
  // Not while someone is still typing their first try.
  const [isChecked, setIsChecked] = useState(false)
  const name = readDesignName(text)
  const problem = isChecked && !name.ok ? name.error : ""

  function submit(event: SubmitEvent) {
    event.preventDefault()
    setIsChecked(true)
    if (!name.ok) return
    store.edit(rename(name.value))
    onDone()
  }

  return (
    <form noValidate className="grid gap-4" onSubmit={submit}>
      <div className="grid gap-2">
        <Label htmlFor={id}>Name</Label>
        <Input
          id={id}
          autoComplete="off"
          value={text}
          aria-invalid={problem !== ""}
          aria-describedby={`${id}-problem`}
          onChange={(event) => setText(event.target.value)}
          onFocus={(event) => event.target.select()}
        />
        <p
          id={`${id}-problem`}
          role="alert"
          className="text-xs text-destructive empty:hidden"
        >
          {problem}
        </p>
      </div>
      <DialogFooter>
        <Button type="submit">Rename</Button>
      </DialogFooter>
    </form>
  )
}
