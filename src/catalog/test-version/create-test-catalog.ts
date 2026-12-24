import { twMerge } from "cn"
import type {
  Catalog,
  CatalogComponent,
  CatalogFont,
  CatalogPart,
  CatalogStyle,
  RuleId,
} from "@/domain/catalog"
import { TEST_VERSION } from "./version"

/** The font that the version after this one does not have. */
export const GONE_FONT = {
  id: "lora-georgia",
  label: "Lora Georgia",
  type: "serif",
  // With the files of a font that is installed for the real versions too.
  value: "'Lora Variable', Georgia, serif",
  packageName: "@fontsource-variable/lora",
  google: { importName: "Lora", subsets: ["latin"] },
} as const satisfies CatalogFont

/** The part that the version after this one does not have. */
const GONE_PART: CatalogPart = {
  ruleId: "cn-badge-variant-plain",
  label: "Variant plain",
  kind: "variant",
}

/** The part that comes with the version after this one. */
const NEW_RULE_ID = "cn-badge-variant-ghost"

/** The style that has the icons of another library in this version. */
export const OTHER_ICONS = {
  styleId: "lyra",
  iconLibrary: "lucide",
} as const

/** Classes that this version has instead of the ones that set the same. */
const OTHER_CLASSES: Readonly<Record<RuleId, string>> = {
  "cn-button-size-default": "h-10 px-4",
  "cn-card": "rounded-md",
}

/**
 * Makes an old version for tests from the newest one: a copy, with one or two
 * differences of each kind that a version can have. `badge.tsx` has the other
 * markup.
 */
export function createTestCatalog(newest: Catalog): Catalog {
  return {
    version: TEST_VERSION,
    styles: newest.styles.map(withOldStyle),
    components: newest.components.map(withOldParts),
    fonts: [...newest.fonts, GONE_FONT],
  }
}

function withOldStyle(style: CatalogStyle): CatalogStyle {
  const { tokens } = style
  const { [NEW_RULE_ID]: _, ...rules } = style.rules
  const changed = Object.entries(OTHER_CLASSES).map(([id, classes]) => [
    id,
    twMerge(style.rules[id as RuleId], classes),
  ])
  return {
    ...style,
    iconLibrary:
      style.id === OTHER_ICONS.styleId
        ? OTHER_ICONS.iconLibrary
        : style.iconLibrary,
    tokens: {
      shared: { ...tokens.shared, radius: "0.5rem" },
      light: { ...tokens.light, primary: "oklch(0.488 0.243 264.376)" },
      dark: tokens.dark,
    },
    rules: {
      ...rules,
      ...Object.fromEntries(changed),
      [GONE_PART.ruleId]: "bg-muted text-foreground",
    },
  }
}

function withOldParts(component: CatalogComponent): CatalogComponent {
  if (component.id !== "badge") return component
  const parts = component.parts.filter(({ ruleId }) => ruleId !== NEW_RULE_ID)
  return { ...component, parts: [...parts, GONE_PART], fingerprint: "test" }
}
