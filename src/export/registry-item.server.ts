import type { ThemeTokens } from "@/domain/catalog"
import type { Exporter } from "@/export/exporter.server"
import type { RegistryItem } from "@/export/shadcn.server"

/** Makes the JSON that `npx shadcn add <link>` installs. */
export const registryItemExporter: Exporter<RegistryItem> = {
  id: "registry-item",
  export: async ({ name, tokens, components, dependencies }) => ({
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: "design-system",
    title: name,
    // Only for a style or a theme does the CLI replace the variables that the
    // project already has.
    type: "registry:style",
    dependencies: [...dependencies],
    cssVars: toCssVars(tokens),
    files: components.map(({ id, source }) => ({
      path: `registry/ui/${id}.tsx`,
      type: "registry:ui",
      content: source,
    })),
  }),
}

/**
 * `light` and `dark` become plain variables in `:root` and `.dark`. `theme`
 * goes into Tailwind's `@theme inline`, which is where a utility such as
 * `shadow-md` takes its value from.
 *
 * Fonts are left out, so the project keeps its own. Naming a font that it has
 * not installed would only break its text.
 */
function toCssVars({
  shared,
  light,
  dark,
}: ThemeTokens): RegistryItem["cssVars"] {
  return {
    theme: {
      spacing: shared.spacing,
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
