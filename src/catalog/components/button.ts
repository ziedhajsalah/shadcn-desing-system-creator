import type { ComponentFiles } from "./files"
import { pickVersion } from "./pick-version"

const { component, classes } = pickVersion(
  import.meta.glob<ComponentFiles["button"]>("../*/preview/button.tsx", {
    eager: true,
  })
)

export const Button = component("Button")
export const buttonVariants = classes("buttonVariants")
