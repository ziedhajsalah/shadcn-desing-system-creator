import { colors } from "./colors/colors"
import { fonts } from "./fonts"
import { radiusAndSpacing } from "./radius-and-spacing"
import { shadows } from "./shadows"
import type { ThemeSection } from "./theme-section"

/** In the order of the editor. To add a section, add its file and a line here. */
export const themeSections: readonly [ThemeSection, ...Array<ThemeSection>] = [
  colors,
  radiusAndSpacing,
  fonts,
  shadows,
]
