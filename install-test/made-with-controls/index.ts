import type { DesignSystem } from "@/domain/design-schema"
import { unedited } from "../starting-design"
import { badge } from "./badge"
import { button } from "./button"
import { card } from "./card"
import { checkbox } from "./checkbox"
import { dialog } from "./dialog"
import { input } from "./input"
import { select } from "./select"
import { tabs } from "./tabs"

/** Every rule of every component, changed as a person does it in the panel. */
export const madeWithControls: DesignSystem = {
  ...unedited,
  name: "Made with controls",
  rules: {
    ...button,
    ...input,
    ...card,
    ...badge,
    ...select,
    ...dialog,
    ...tabs,
    ...checkbox,
  },
}
