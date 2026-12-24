import type { ComponentFiles } from "./files"
import { pickVersion } from "./pick-version"

const { component } = pickVersion(
  import.meta.glob<ComponentFiles["dialog"]>("../*/preview/dialog.tsx", {
    eager: true,
  })
)

export const Dialog = component("Dialog")
export const DialogClose = component("DialogClose")
export const DialogContent = component("DialogContent")
export const DialogDescription = component("DialogDescription")
export const DialogFooter = component("DialogFooter")
export const DialogHeader = component("DialogHeader")
export const DialogOverlay = component("DialogOverlay")
export const DialogPortal = component("DialogPortal")
export const DialogTitle = component("DialogTitle")
export const DialogTrigger = component("DialogTrigger")
