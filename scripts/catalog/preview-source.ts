import { transformIcons, transformStyle } from "shadcn/utils"
import { isRuleName, splitClasses } from "./class-names.ts"
import {
  addImport,
  applyEdits,
  findClassSlots,
  rewriteImports,
} from "./typescript-source.ts"

const UI_FOLDER = "@/registry/bases/base/ui/"

/** Has `withRules`, and a `cva` that adds the classes of the rules too. */
const LIVE_RULES = "@/catalog/live-rules"

// The step reads nothing else from a project's settings.
const ICON_OPTIONS = {
  config: { iconLibrary: "lucide" },
} as Pick<Parameters<typeof transformIcons>[0], "config">

/**
 * Turns a component source into one that runs inside this app, next to the
 * other previews. It gets the classes of its rules while it runs, so the preview
 * can restyle it.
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
  const fileName = `${id}.tsx`
  const withImports = rewriteImports(fileName, withIcons, (specifier) => {
    if (specifier === "class-variance-authority") return LIVE_RULES
    if (specifier.startsWith(UI_FOLDER)) {
      return `./${specifier.slice(UI_FOLDER.length)}`
    }
    if (specifier.startsWith("@/")) {
      throw new Error(`${fileName}: cannot resolve ${specifier} in the preview`)
    }
    return specifier
  })
  return addRules(fileName, withImports)
}

/**
 * Puts `withRules()` around each string with cn-* names, except in `cva()`,
 * where the strings are read before there are any rules.
 */
function addRules(fileName: string, source: string): string {
  const edits = findClassSlots(fileName, source)
    .flat()
    .filter(
      ({ place, text }) =>
        place !== "cva" && splitClasses(text).some(isRuleName)
    )
    .map(({ start, end, text, place }) => {
      const call = `withRules(${JSON.stringify(text)})`
      return { start, end, text: place === "attribute" ? `{${call}}` : call }
    })
  if (edits.length === 0) return source
  return addImport(
    fileName,
    applyEdits(source, edits),
    `import { withRules } from "${LIVE_RULES}"`
  )
}
