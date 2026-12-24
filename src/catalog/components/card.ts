import type { ComponentFiles } from "./files"
import { pickVersion } from "./pick-version"

const { component } = pickVersion(
  import.meta.glob<ComponentFiles["card"]>("../*/preview/card.tsx", {
    eager: true,
  })
)

export const Card = component("Card")
export const CardAction = component("CardAction")
export const CardContent = component("CardContent")
export const CardDescription = component("CardDescription")
export const CardFooter = component("CardFooter")
export const CardHeader = component("CardHeader")
export const CardTitle = component("CardTitle")
