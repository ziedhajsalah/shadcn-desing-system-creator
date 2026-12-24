import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { LinkToDesign } from "./link-to-design"

/** The button that gives a link to the design, with its dialog. */
export function ShareDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        Share
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share</DialogTitle>
          <DialogDescription>
            Whoever opens the link sees this design, and can change a copy of
            it. Yours stays as it is.
          </DialogDescription>
        </DialogHeader>
        <LinkToDesign />
      </DialogContent>
    </Dialog>
  )
}
