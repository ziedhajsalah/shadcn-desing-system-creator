import type { ThemeTokens } from "@/domain/catalog"
import { TEXT_FONT_RULE } from "@/domain/theme-css"
import type { Exporter } from "@/export/exporter.server"
import { planFonts } from "@/export/font-item.server"
import type { FontPlan } from "@/export/font-item.server"
import { fontAddress } from "@/export/respond-to-font.server"
import type { RegistryItem } from "@/export/shadcn.server"

/**
 * Makes the JSON that `npx shadcn add <link>` installs. `origin` is this app's
 * address, where the CLI gets the fonts.
 */
export function createRegistryItemExporter(
  origin: string
): Exporter<RegistryItem> {
  return {
    id: "registry-item",
    export: async (compiled) => {
      const { design, catalog, tokens, components, dependencies } = compiled
      const fonts = planFonts(compiled.fonts)
      return {
        $schema: "https://ui.shadcn.com/schema/registry-item.json",
        name: "design-system",
        title: design.name,
        // Only for a style or a theme does the CLI replace the variables that
        // the project already has.
        type: "registry:style",
        dependencies: [...dependencies],
        // The CLI only installs a font that is an item of its own.
        registryDependencies: fonts.uses.map((use) =>
          fontAddress(origin, catalog.version, use)
        ),
        cssVars: toCssVars(tokens, fonts),
        ...(compiled.fonts.setsTextFont && {
          css: {
            [TEXT_FONT_RULE.selector]: { [TEXT_FONT_RULE.declaration]: {} },
          },
        }),
        files: components.map(({ id, source }) => ({
          path: `registry/ui/${id}.tsx`,
          type: "registry:ui",
          content: source,
        })),
      }
    },
  }
}

/**
 * `light` and `dark` become plain variables in `:root` and `.dark`. `theme`
 * goes into Tailwind's `@theme inline`, which is where a utility such as
 * `shadow-md` takes its value from.
 */
function toCssVars(
  { shared, light, dark }: ThemeTokens,
  fonts: FontPlan
): RegistryItem["cssVars"] {
  return {
    theme: {
      spacing: shared.spacing,
      ...fonts.variables,
      "shadow-sm": shared["shadow-sm"],
      "shadow-md": shared["shadow-md"],
      "shadow-lg": shared["shadow-lg"],
      "shadow-xl": shared["shadow-xl"],
    },
    // The CLI makes radius-sm, radius-md and the others from this one.
    light: { ...light, radius: shared.radius },
    dark: { ...dark },
  }
}
