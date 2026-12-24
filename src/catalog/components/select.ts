import type { ComponentFiles } from "./files"
import { pickVersion } from "./pick-version"

const { component } = pickVersion(
  import.meta.glob<ComponentFiles["select"]>("../*/preview/select.tsx", {
    eager: true,
  })
)

export const Select = component("Select")
export const SelectContent = component("SelectContent")
export const SelectGroup = component("SelectGroup")
export const SelectItem = component("SelectItem")
export const SelectLabel = component("SelectLabel")
export const SelectScrollDownButton = component("SelectScrollDownButton")
export const SelectScrollUpButton = component("SelectScrollUpButton")
export const SelectSeparator = component("SelectSeparator")
export const SelectTrigger = component("SelectTrigger")
export const SelectValue = component("SelectValue")
