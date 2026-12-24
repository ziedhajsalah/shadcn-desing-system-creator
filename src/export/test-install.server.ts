import ts from "typescript"
import type { CatalogStyle } from "@/domain/catalog"
import { applyRules, finishComponent } from "@/export/shadcn.server"

/** What a component's file exports. */
export type ComponentFile = Readonly<Record<string, unknown>>

/** What a component is given in a project. */
type Style = Pick<CatalogStyle, "rules" | "iconLibrary">

/**
 * Test helper. Does with component files what an install does, and then runs
 * them. Gives what each one exports, by component id.
 */
export async function installComponents(
  sources: ReadonlyMap<string, string>,
  style: Style
): Promise<ReadonlyMap<string, ComponentFile>> {
  const files = new Map<string, Promise<ComponentFile>>()
  const load = (id: string): Promise<ComponentFile> => {
    const file = files.get(id) ?? install(sources.get(id) ?? "", style, load)
    files.set(id, file)
    return file
  }
  return new Map(
    await Promise.all(
      [...sources.keys()].map(async (id) => [id, await load(id)] as const)
    )
  )
}

async function install(
  source: string,
  { rules, iconLibrary }: Style,
  load: (id: string) => Promise<ComponentFile>
): Promise<ComponentFile> {
  const finished = await finishComponent(
    await applyRules(source, rules),
    iconLibrary
  )
  return runFile(finished, load)
}

/**
 * Runs the text of a file. `load` gives what a component exports that the file
 * imports from its project.
 */
export async function runFile(
  source: string,
  load?: (id: string) => Promise<ComponentFile>
): Promise<ComponentFile> {
  const { outputText, imports } = toJavaScript(source)
  const modules = new Map(
    await Promise.all(
      imports.map(async (path) => {
        const component = /^@\/components\/ui\/([\w-]+)$/.exec(path)?.[1]
        const module: unknown =
          component && load
            ? await load(component)
            : await import(/* @vite-ignore */ path)
        return [path, module] as const
      })
    )
  )
  const file = {}
  new Function("exports", "require", outputText)(file, (path: string) =>
    modules.get(path)
  )
  return file
}

function toJavaScript(source: string) {
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  })
  const { importedFiles } = ts.preProcessFile(outputText, true, true)
  return { outputText, imports: importedFiles.map(({ fileName }) => fileName) }
}
