import { readFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { COMPONENT_IDS } from "./components.ts"

export const REPOSITORY = "shadcn-ui/ui"

const PATHS = {
  license: "LICENSE.md",
  style: "apps/v4/registry/styles/style-nova.css",
  presets: "packages/shadcn/src/preset/defaults.ts",
  themes: "apps/v4/registry/themes.ts",
  fonts: "apps/v4/lib/font-definitions.ts",
}
const COMPONENTS_PATH = "apps/v4/registry/bases/base/ui"

/** The text of every file we take from shadcn. */
export type Upstream = Readonly<Record<keyof typeof PATHS, string>> & {
  readonly components: ReadonlyMap<string, string>
}

/** Reads one file, given its path in shadcn's repository. */
export type ReadUpstreamFile = (path: string) => Promise<string>

export async function loadUpstream(read: ReadUpstreamFile): Promise<Upstream> {
  const [license, style, presets, themes, fonts, components] =
    await Promise.all([
      read(PATHS.license),
      read(PATHS.style),
      read(PATHS.presets),
      read(PATHS.themes),
      read(PATHS.fonts),
      Promise.all(
        COMPONENT_IDS.map(
          async (id) =>
            [id, await read(`${COMPONENTS_PATH}/${id}.tsx`)] as const
        )
      ),
    ])
  return {
    license,
    style,
    presets,
    themes,
    fonts,
    components: new Map(components),
  }
}

export function readFromGitHub(commit: string): ReadUpstreamFile {
  return async (path) => {
    const url = `https://raw.githubusercontent.com/${REPOSITORY}/${commit}/${path}`
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Could not fetch ${url}: HTTP ${response.status}`)
    }
    return response.text()
  }
}

/** Tailwind's own default theme, from the installed package. */
export function readTailwindTheme(): Promise<string> {
  const { resolve } = createRequire(import.meta.url)
  return readFile(resolve("tailwindcss/theme.css"), "utf8")
}
