import * as testFile from "../test-version/badge"
import type { ComponentFiles } from "./files"
import { pickVersion } from "./pick-version"

const { component, classes } = pickVersion(
  import.meta.glob<ComponentFiles["badge"]>("../*/preview/badge.tsx", {
    eager: true,
  }),
  import.meta.env.DEV ? testFile : undefined
)

export const Badge = component("Badge")
export const badgeVariants = classes("badgeVariants")
