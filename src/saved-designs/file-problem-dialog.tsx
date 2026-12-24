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
import type { FileProblem } from "./explain-file-error"

interface FileProblemDialogProps extends Pick<
  ComponentProps<typeof AlertDialogContent>,
  "finalFocus"
> {
  readonly fileName: string
  readonly problem: FileProblem
  readonly isOpen: boolean
  readonly onClose: () => void
  readonly onChooseAnother: () => void
}

/** Says why a file cannot be opened. */
export function FileProblemDialog({
  fileName,
  problem: { message, detail },
  isOpen,
  onClose,
  onChooseAnother,
  finalFocus,
}: FileProblemDialogProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent finalFocus={finalFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle className="max-w-full wrap-anywhere">
            “{fileName}” cannot be opened
          </AlertDialogTitle>
          <AlertDialogDescription
            render={<div />}
            className="grid max-w-full gap-2 wrap-break-word"
          >
            <p>{message}</p>
            {detail && <p className="text-foreground">{detail}</p>}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Close</AlertDialogCancel>
          <AlertDialogAction onClick={onChooseAnother}>
            Choose another file…
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
