import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import type { Catalog, CatalogStyle, ColorTokenId } from "@/domain/catalog"

function everyColor(value: string): Record<ColorTokenId, string> {
  return Object.fromEntries(COLOR_TOKEN_IDS.map((id) => [id, value])) as Record<
    ColorTokenId,
    string
  >
}

const nova: CatalogStyle = {
  id: "nova",
  label: "Nova",
  iconLibrary: "lucide",
  projectTextFont: "font-sans",
  tokens: {
    shared: {
      radius: "0.625rem",
      spacing: "0.25rem",
      "font-heading": "var(--font-sans)",
      "font-sans": "Geist",
      "font-mono": "Geist Mono",
      "shadow-sm": "0 1px 2px rgb(0 0 0 / 0.05)",
      "shadow-md": "0 4px 6px rgb(0 0 0 / 0.1)",
      "shadow-lg": "0 10px 15px rgb(0 0 0 / 0.1)",
      "shadow-xl": "0 20px 25px rgb(0 0 0 / 0.1)",
    },
    light: { ...everyColor("oklch(1 0 0)"), primary: "oklch(0.205 0 0)" },
    dark: { ...everyColor("oklch(0.145 0 0)"), primary: "oklch(0.922 0 0)" },
  },
  rules: {
    "cn-button": "inline-flex items-center rounded-lg",
    "cn-button-size-default": "h-8 gap-1.5 px-2.5",
    "cn-card": "rounded-xl py-4",
  },
}

/** A small catalog for tests of the domain. */
export const testCatalog: Catalog = {
  version: "test-1",
  styles: [
    nova,
    {
      ...nova,
      id: "vega",
      label: "Vega",
      rules: { ...nova.rules, "cn-card": "rounded-2xl py-6" },
    },
    // Text and code have the same font, and a project uses the one for code.
    {
      ...nova,
      id: "lyra",
      label: "Lyra",
      projectTextFont: "font-mono",
      tokens: {
        ...nova.tokens,
        shared: {
          ...nova.tokens.shared,
          "font-sans": "Fira Code",
          "font-mono": "Fira Code",
        },
      },
    },
  ],
  components: [
    {
      id: "button",
      label: "Button",
      parts: [
        { ruleId: "cn-button", label: "Button", kind: "base" },
        {
          ruleId: "cn-button-size-default",
          label: "Size default",
          kind: "size",
        },
      ],
      states: ["default", "hover", "focus", "disabled"],
      fingerprint: "button-1",
    },
    {
      id: "card",
      label: "Card",
      parts: [{ ruleId: "cn-card", label: "Card", kind: "base" }],
      states: ["default"],
      fingerprint: "card-1",
    },
  ],
  fonts: [
    {
      id: "geist",
      label: "Geist",
      type: "sans",
      value: "Geist",
      packageName: "@fontsource-variable/geist",
      google: { importName: "Geist", subsets: ["latin"] },
    },
    {
      id: "lora",
      label: "Lora",
      type: "serif",
      value: "Lora, serif",
      packageName: "@fontsource-variable/lora",
      google: { importName: "Lora", subsets: ["latin"] },
    },
    {
      id: "fira-code",
      label: "Fira Code",
      type: "mono",
      value: "Fira Code",
      packageName: "@fontsource-variable/fira-code",
      google: { importName: "Fira_Code", subsets: ["latin"] },
    },
  ],
}

export function findTestCatalog(version: string): Catalog | undefined {
  return version === testCatalog.version ? testCatalog : undefined
}
