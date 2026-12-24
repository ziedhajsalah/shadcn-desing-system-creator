import type { ComponentFiles } from "./files"
import { pickVersion } from "./pick-version"

const { component, classes } = pickVersion(
  import.meta.glob<ComponentFiles["tabs"]>("../*/preview/tabs.tsx", {
    eager: true,
  })
)

export const Tabs = component("Tabs")
export const TabsContent = component("TabsContent")
export const TabsList = component("TabsList")
export const TabsTrigger = component("TabsTrigger")
export const tabsListVariants = classes("tabsListVariants")
