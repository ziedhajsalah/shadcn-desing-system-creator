/**
 * The only module of the app that uses the shadcn package. Its compiler can change
 * without notice, so the version is pinned and the tests here compare its results.
 */
import {
  transformFont,
  transformIcons,
  transformMenu,
  transformStyle,
} from "shadcn/utils"
import type { IconLibraryId, RuleId } from "@/domain/catalog"

/** What shadcn's CLI expects at the address given to `shadcn add`. */
export type { RegistryItem } from "shadcn/schema"

/**
 * Replaces the `cn-*` names in a component's source with the classes of their
 * rules. Names without a rule are removed, except the few that shadcn's CLI
 * replaces during install, such as `cn-font-heading`.
 */
export function applyRules(
  source: string,
  rules: Readonly<Record<RuleId, string>>
): Promise<string> {
  const styleMap = Object.fromEntries(
    Object.entries(rules).map(([id, classes]) => [id, withoutNames(classes)])
  )
  return transformStyle(source, { styleMap })
}

/**
 * Leaves out the classes that have such a name in them. Only a link that someone
 * made by hand has any, because the editor refuses them. shadcn's code would cut
 * the name out of the middle of a class, and what is left can mean something else:
 * `[width:calc(1px/cn-x*2)]` would start a comment that hides the CSS after it.
 */
function withoutNames(classes: string): string {
  return classes
    .split(/\s+/)
    .filter((className) => !/\bcn-/.test(className))
    .join(" ")
}

type FinishingStep = typeof transformIcons
type ProjectConfig = Parameters<FinishingStep>[0]["config"]
type Transformer = NonNullable<
  Parameters<typeof transformStyle>[1]["transformers"]
>[number]

/** What the steps read of the settings in a project that `shadcn init` made. */
const NEW_PROJECT = {
  menuColor: "default",
  resolvedPaths: { tailwindCss: "" },
}

/**
 * Fills in what `applyRules` leaves to shadcn's CLI, in the same way: the icons,
 * the imports and the last names. The result is the file that `shadcn add` writes
 * into a new project with this icon library. There, the CLI also removes
 * "use client" if the project has no use for it.
 */
export function finishComponent(
  source: string,
  iconLibrary: IconLibraryId
): Promise<string> {
  const config = { ...NEW_PROJECT, iconLibrary } as ProjectConfig
  const steps = [transformIcons, transformMenu, transformFont].map(
    (step): Transformer =>
      ({ sourceFile }) =>
        step({
          config,
          supportedFontMarkers: ["cn-font-heading"],
          filename: "component.tsx",
          raw: source,
          sourceFile,
        })
  )
  return transformStyle(source, {
    styleMap: {},
    transformers: [pointImportsAtProject, ...steps],
  })
}

/** The CLI's own step for this is not in `shadcn/utils`. */
const pointImportsAtProject: Transformer = async ({ sourceFile }) => {
  for (const declaration of sourceFile.getImportDeclarations()) {
    const path = declaration.getModuleSpecifierValue()
    declaration.setModuleSpecifier(
      path.replace(/^@\/registry\/.+\/ui\//, "@/components/ui/")
    )
  }
  return sourceFile
}
