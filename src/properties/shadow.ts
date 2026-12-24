import type { ShadowTokenId } from "@/domain/catalog"
import { createUtilityAdapter } from "./utility/create-utility-adapter"
import { createStepNotation } from "./utility/step-notation"

type ThemeShadow = ShadowTokenId extends `shadow-${infer TSize}` ? TSize : never

/**
 * The shadows of the theme, from small to large, with their names for people.
 * Tailwind has others, such as `shadow-xs`, which do not change with the theme.
 */
export const SHADOW_STEPS: Readonly<Record<"none" | ThemeShadow, string>> = {
  none: "None",
  sm: "Small",
  md: "Medium",
  lg: "Large",
  xl: "Extra large",
}

export type ShadowStep = keyof typeof SHADOW_STEPS

export const shadow = createUtilityAdapter<ShadowStep, "shadow">({
  id: "shadow",
  label: "Shadow",
  kind: "shadow",
  utility: "shadow",
  exampleValue: "sm",
  notation: createStepNotation(SHADOW_STEPS),
})
