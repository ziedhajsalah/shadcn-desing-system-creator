import { currentCatalog } from "@/catalog"
import type { StyleId } from "@/domain/catalog"
import { createDesign } from "@/domain/create-design"
import type { DesignSystem } from "@/domain/design-schema"
import { startingStyle } from "@/domain/starting-style"
import { findFont } from "../../e2e/support/fonts"
import { badge } from "./badge"
import { button } from "./button"
import { card } from "./card"
import { startFrom } from "./change"
import { checkbox } from "./checkbox"
import { dialog } from "./dialog"
import { input } from "./input"
import { select } from "./select"
import { tabs } from "./tabs"

const COMPONENTS = [button, input, card, badge, select, dialog, tabs, checkbox]

/**
 * No style starts with any of these. The font for headings stays that of the style:
 * in Sera another one than for the text, and in the others the same.
 */
const THEME: DesignSystem["tokens"] = {
  shared: {
    "font-sans": findFont("lora").value,
    "font-mono": findFont("geist-mono").value,
    radius: "0.875rem",
    // The build of a project keeps six digits of a size. With 0.28125rem, an icon
    // button of 7.25 steps gets 2.03906rem and not 2.0390625rem, which is 1/64 of a
    // pixel smaller than in the preview.
    spacing: "0.3rem",
    "shadow-lg": "0 6px 12px -2px oklch(0.4 0.1 250 / 40%)",
  },
  light: { primary: "oklch(0.5 0.15 150)", ring: "oklch(0.7 0.15 60)" },
  dark: { primary: "oklch(0.8 0.1 200)", muted: "oklch(0.35 0.05 300)" },
}

/**
 * A design that starts with this style, with the theme and every rule of every
 * component changed as a person does it in the panel.
 */
export function madeWithControls(styleId: StyleId): DesignSystem {
  const unedited = createDesign(currentCatalog, styleId, "Made with controls")
  const edit = startFrom(startingStyle(unedited, currentCatalog).rules)
  return {
    ...unedited,
    tokens: THEME,
    rules: Object.assign({}, ...COMPONENTS.map((change) => change(edit))),
  }
}
