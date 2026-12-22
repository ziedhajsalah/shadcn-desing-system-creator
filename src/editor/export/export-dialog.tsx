import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { InstallOutput } from "./install-output"

/** Its content only exists while it is open, so edits do not pack a link. */
export function ExportDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button size="sm" />}>Export</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Export</DialogTitle>
          <DialogDescription>
            Install the theme and the components in your project.
          </DialogDescription>
        </DialogHeader>
        <InstallOutput />
      </DialogContent>
    </Dialog>
  )
}
