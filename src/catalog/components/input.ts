import type { ComponentFiles } from "./files"
import { pickVersion } from "./pick-version"

const { component } = pickVersion(
  import.meta.glob<ComponentFiles["input"]>("../*/preview/input.tsx", {
    eager: true,
  })
)

export const Input = component("Input")
