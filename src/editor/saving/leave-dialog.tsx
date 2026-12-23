import { useBlocker } from "@tanstack/react-router"
import type { ShouldBlockFn } from "@tanstack/react-router"
import { useCallback } from "react"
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
import { useSaveState, useSaving } from "./saving-context"

/**
 * Asks before the person goes to another design or page while this one cannot be
 * saved. `saveWithPage` does the same for closing the tab, and for opening a link.
 */
export function LeaveDialog() {
  const { autosave, designId } = useSaving()
  const problem = useSaveState((state) => state.problem)
  const shouldBlockFn = useCallback<ShouldBlockFn>(
    async ({ next }) => {
      await autosave.saveNow()
      // Only the part of the address after the `#` changes. See `useLinkInAddress`.
      const isStaying =
        next.routeId === "/editor" && next.search.design === designId
      return !isStaying && autosave.getState().hasUnsavedEdits
    },
    [autosave, designId]
  )
  const { status, proceed, reset } = useBlocker({
    shouldBlockFn,
    enableBeforeUnload: false,
    withResolver: true,
  })

  return (
    <AlertDialog
      open={status === "blocked"}
      onOpenChange={(isOpen) => {
        if (!isOpen) reset?.()
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Leave without saving?</AlertDialogTitle>
          <AlertDialogDescription>
            {problem?.message} If you leave, your latest changes are lost.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Stay</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={proceed}>
            Leave
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
