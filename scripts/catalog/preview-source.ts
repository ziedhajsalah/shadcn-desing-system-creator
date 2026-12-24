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

/** What our files import instead of what the sources do. */
const REPLACEMENTS: Readonly<Record<string, string>> = {
  "class-variance-authority": LIVE_RULES,
  "@/app/(create)/components/icon-placeholder": "@/catalog/live-icons",
}

/**
 * Turns a component source into one that runs inside this app, next to the
 * other previews. It gets the classes of its rules and its icons while it runs, so
 * the preview can restyle it.
 */
export function toPreviewSource(id: string, source: string): string {
  const fileName = `${id}.tsx`
  const withImports = rewriteImports(fileName, source, (specifier) => {
    const replacement = REPLACEMENTS[specifier]
    if (replacement) return replacement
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
