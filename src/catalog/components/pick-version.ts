import { createElement } from "react"
import type { ComponentType } from "react"
import { folderOf } from "@/catalog"
import { TEST_VERSION } from "@/catalog/test-version/version"
import { readVersion } from "./catalog-components"

/**
 * Makes components out of a file that every version has. Each of them is the one
 * of the version that `CatalogComponents` names, so our pages can use it like the
 * real one, and need to know nothing about versions.
 *
 * `files` has the file of each version by its path from here. The types are those
 * of the first version, as `files.ts` says. `testFile` is for a component that the
 * test version has of its own.
 */
export function pickVersion<TFile extends object>(
  files: Readonly<Record<string, TFile>>,
  testFile?: object
) {
  const byVersion = new Map(
    Object.entries(files).map(([path, file]) => [path.split("/")[1], file])
  )
  if (import.meta.env.DEV && testFile) {
    byVersion.set(TEST_VERSION, testFile as TFile)
  }

  /** Only works while rendering. */
  function readFile(): TFile {
    const version = readVersion()
    const file = byVersion.get(version) ?? byVersion.get(folderOf(version))
    if (!file) throw new Error(`Catalog ${version} lacks a component.`)
    return file
  }

  return {
    component<TName extends keyof TFile & string>(name: TName): TFile[TName] {
      function Picked(props: object) {
        return createElement(readFile()[name] as ComponentType<object>, props)
      }
      Picked.displayName = name
      return Picked as TFile[TName]
    },

    /** For a function that gives classes, such as `buttonVariants`. */
    classes<TName extends keyof TFile & string>(name: TName): TFile[TName] {
      const pick = (...args: ReadonlyArray<unknown>) =>
        (readFile()[name] as (...all: ReadonlyArray<unknown>) => string)(
          ...args
        )
      return pick as TFile[TName]
    },
  }
}
