import { useNavigate } from "@tanstack/react-router"
import { useState } from "react"
import type { ComponentProps } from "react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import type { DesignRepository } from "@/storage/design-repository"

interface DeleteDialogProps extends Pick<
  ComponentProps<typeof AlertDialogContent>,
  "finalFocus"
> {
  readonly repository: DesignRepository
  readonly designId: string
  /** What to call the design. */
  readonly name: string
  readonly isOpen: boolean
  readonly onClose: () => void
}

/** Asks, deletes the design that is open, and goes to another one. */
export function DeleteDialog({
  repository,
  designId,
  name,
  isOpen,
  onClose,
  finalFocus,
}: DeleteDialogProps) {
  const navigate = useNavigate()
  const [error, setError] = useState("")

  async function remove() {
    const removed = await repository.remove(designId)
    if (!removed.ok) {
      setError(removed.error.message)
      return
    }
    // The address of a deleted design is no use in the history, and there is no
    // point in asking about edits of it.
    await navigate({ to: "/editor", replace: true, ignoreBlocker: true })
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent finalFocus={finalFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle className="max-w-full wrap-break-word">
            Delete “{name}”?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <p role="alert" className="text-sm text-destructive empty:hidden">
          {error}
        </p>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={remove}>
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
