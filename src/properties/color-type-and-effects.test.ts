import { expect, it } from "vitest"
import { backgroundColor } from "./background-color"
import { borderColor } from "./border-color"
import type { ColorValue } from "./color"
import { fontSize } from "./font-size"
import type { FontSize } from "./font-size"
import { fontWeight } from "./font-weight"
import type { FontWeight } from "./font-weight"
import { letterSpacing } from "./letter-spacing"
import { opacity } from "./opacity"
import { ringColor } from "./ring-color"
import { ringWidth } from "./ring-width"
import { shadow } from "./shadow"
import type { ShadowStep } from "./shadow"
import { textColor } from "./text-color"
import { describeCases } from "./utility/describe-cases"

const color = (name: "input" | "primary" | "ring", percent = 100) =>
  ({ color: name, opacity: percent }) satisfies ColorValue
const custom = (text: string) => ({ custom: text })

const MIX = "bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]"

describeCases(backgroundColor, color("primary", 80), [
  ["", null, "bg-primary/80", ""],
  ["bg-input/30 p-2", color("input", 30), "bg-primary/80 p-2", "p-2"],
  ["bg-transparent", { color: "transparent" }, "bg-primary/80", ""],
  [MIX, custom(MIX), "bg-primary/80", ""],
  [
    "bg-clip-padding bg-cover",
    null,
    "bg-clip-padding bg-cover bg-primary/80",
    "bg-clip-padding bg-cover",
  ],
])

describeCases(textColor, color("primary"), [
  ["text-current", custom("text-current"), "text-primary", ""],
  [
    "text-sm/6 text-left text-input",
    color("input"),
    "text-sm/6 text-left text-primary",
    "text-sm/6 text-left",
  ],
  [
    "text-shadow-red-500",
    null,
    "text-shadow-red-500 text-primary",
    "text-shadow-red-500",
  ],
])

describeCases(borderColor, color("primary"), [
  [
    "border border-dashed border-input",
    color("input"),
    "border border-dashed border-primary",
    "border border-dashed",
  ],
  ["border-x-input border-y-input", color("input"), "border-primary", ""],
  // Only this side has a colour of its own.
  ["border-t-input", color("input"), "border-t-primary", ""],
  [
    "border-input border-t-red-500",
    custom("border-input border-t-red-500"),
    "border-primary",
    "",
  ],
  ["border-2", null, "border-2 border-primary", "border-2"],
])

describeCases<FontSize>(fontSize, { step: "lg", lineHeight: null }, [
  ["text-sm", { step: "sm", lineHeight: null }, "text-lg", ""],
  ["text-[0.8rem]", { pixels: 12.8, lineHeight: null }, "text-lg", ""],
  ["text-[13px]/5", { pixels: 13, lineHeight: "5" }, "text-lg", ""],
  ["text-sm/6", { step: "sm", lineHeight: "6" }, "text-lg", ""],
  ["text-(length:--x)", custom("text-(length:--x)"), "text-lg", ""],
  ["text-input", null, "text-input text-lg", "text-input"],
  // A line height in a class of its own stays, and still has an effect.
  [
    "text-sm leading-6",
    { step: "sm", lineHeight: null },
    "text-lg leading-6",
    "leading-6",
  ],
  ["p-2 leading-6 m-2", null, "p-2 text-lg leading-6 m-2", "p-2 leading-6 m-2"],
  ["hover:leading-6", null, "hover:leading-6 text-lg", "hover:leading-6"],
])

describeCases<FontWeight>(fontWeight, "bold", [
  ["font-medium", "medium", "font-bold", ""],
  ["font-[450]", custom("font-[450]"), "font-bold", ""],
  [
    "font-heading cn-font-heading",
    null,
    "font-heading cn-font-heading font-bold",
    "font-heading cn-font-heading",
  ],
])

describeCases(letterSpacing, -2.9, [
  ["", null, "tracking-[-0.029em]", ""],
  ["tracking-tight", -2.5, "tracking-[-0.029em]", ""],
  ["tracking-[0.07em]", 7, "tracking-[-0.029em]", ""],
  // How many percent this is depends on the font size.
  ["tracking-[1px]", custom("tracking-[1px]"), "tracking-[-0.029em]", ""],
])

describeCases(opacity, 33.3, [
  ["", null, "opacity-[33.3%]", ""],
  ["opacity-50 p-2", 50, "opacity-[33.3%] p-2", "p-2"],
  ["opacity-[0.67]", 67, "opacity-[33.3%]", ""],
  ["opacity-(--x)", custom("opacity-(--x)"), "opacity-[33.3%]", ""],
  // More than Tailwind knows.
  ["opacity-150", custom("opacity-150"), "opacity-[33.3%]", ""],
])

describeCases<ShadowStep>(shadow, "lg", [
  ["shadow-none", "none", "shadow-lg", ""],
  // These do not change with the theme.
  ["shadow-xs", custom("shadow-xs"), "shadow-lg", ""],
  ["shadow", custom("shadow"), "shadow-lg", ""],
  ["shadow-sm/50", custom("shadow-sm/50"), "shadow-lg", ""],
  ["shadow-[0_1px_red]", custom("shadow-[0_1px_red]"), "shadow-lg", ""],
  [
    "shadow-red-500 inset-shadow-sm",
    null,
    "shadow-red-500 inset-shadow-sm shadow-lg",
    "shadow-red-500 inset-shadow-sm",
  ],
])

describeCases(ringWidth, 2, [
  ["ring-1 ring-ring/50", 1, "ring-2 ring-ring/50", "ring-ring/50"],
  ["ring", 1, "ring-2", ""],
  ["ring-[3px]", 3, "ring-2", ""],
  [
    "inset-ring ring-inset ring-offset-2",
    null,
    "inset-ring ring-inset ring-offset-2 ring-2",
    "inset-ring ring-inset ring-offset-2",
  ],
])

describeCases(ringColor, color("primary"), [
  ["ring-3 ring-ring/50", color("ring", 50), "ring-3 ring-primary", "ring-3"],
  [
    "ring-offset-red-500",
    null,
    "ring-offset-red-500 ring-primary",
    "ring-offset-red-500",
  ],
])

it("gives a ring back its other spelling, as a custom value", () => {
  const state = { modifiers: [], optional: [], isDark: false }

  expect(ringWidth.write("ring-3", state, custom("ring-[3px]"))).toBe(
    "ring-[3px]"
  )
})
