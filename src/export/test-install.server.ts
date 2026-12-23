import ts from "typescript"
import type { CatalogStyle } from "@/domain/catalog"
import { applyRules, finishComponent } from "@/export/shadcn.server"

/** What a component's file exports. */
export type ComponentFile = Readonly<Record<string, unknown>>

/**
 * Test helper. Does with component files what an install does, and then runs
 * them. Gives what each one exports, by component id.
 */
export async function installComponents(
  sources: ReadonlyMap<string, string>,
  rules: CatalogStyle["rules"]
): Promise<ReadonlyMap<string, ComponentFile>> {
  const files = new Map<string, Promise<ComponentFile>>()
  const load = (id: string): Promise<ComponentFile> => {
    const file = files.get(id) ?? install(sources.get(id) ?? "", rules, load)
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
  rules: CatalogStyle["rules"],
  load: (id: string) => Promise<ComponentFile>
): Promise<ComponentFile> {
  const { outputText, imports } = toJavaScript(
    await finishComponent(await applyRules(source, rules))
  )
  const modules = new Map(
    await Promise.all(
      imports.map(async (path) => {
        const component = /^@\/components\/ui\/([\w-]+)$/.exec(path)?.[1]
        const module: unknown = component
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
