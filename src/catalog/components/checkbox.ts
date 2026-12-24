import type { ComponentFiles } from "./files"
import { pickVersion } from "./pick-version"

const { component } = pickVersion(
  import.meta.glob<ComponentFiles["checkbox"]>("../*/preview/checkbox.tsx", {
    eager: true,
  })
)

export const Checkbox = component("Checkbox")
