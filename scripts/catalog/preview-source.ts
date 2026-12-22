import { transformIcons, transformStyle } from "shadcn/utils"
import { rewriteImports } from "./typescript-source.ts"

const UI_FOLDER = "@/registry/bases/base/ui/"

// The step reads nothing else from a project's settings.
const ICON_OPTIONS = {
  config: { iconLibrary: "lucide" },
} as Pick<Parameters<typeof transformIcons>[0], "config">

/**
 * Turns a component source into one that runs inside this app, next to the
 * other previews. Its cn-* names stay, so the preview can restyle it with CSS.
 */
export async function toPreviewSource(
  id: string,
  source: string
): Promise<string> {
  // shadcn's own icon step, so the preview shows the icons an install gets.
  const withIcons = await transformStyle(source, {
    styleMap: {},
    transformers: [
      ({ sourceFile }) =>
        transformIcons({ ...ICON_OPTIONS, filename: id, raw: "", sourceFile }),
    ],
  })
  return rewriteImports(`${id}.tsx`, withIcons, (specifier) => {
    if (specifier.startsWith(UI_FOLDER)) {
      return `./${specifier.slice(UI_FOLDER.length)}`
    }
    if (specifier.startsWith("@/")) {
      throw new Error(`${id}.tsx: cannot resolve ${specifier} in the preview`)
    }
    return specifier
  })
}
