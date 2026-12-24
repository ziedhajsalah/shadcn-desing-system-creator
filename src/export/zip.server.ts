import { strToU8, zipSync } from "fflate"
import { getLicense } from "@/catalog/license.server"
import { DESIGN_FILE_NAME, writeDesignFile } from "@/domain/design-file"
import { figmaTokens } from "@/domain/figma-tokens"
import { fontImports, writeTheme } from "@/domain/theme-css"
import type { CompiledDesignSystem, Exporter } from "@/export/exporter.server"
import { writeGuide } from "@/export/guide/write-guide.server"
import { finishComponent } from "@/export/shadcn.server"

/** The text of files in the zip, by their path there. */
type Files = Readonly<Record<string, string>>

/**
 * What is in the zip. To add a file, add a function that writes it, and a line
 * here. A path never holds text of the design, which can come from a stranger's
 * link: `../` in one could write outside of the folder.
 */
const CONTENTS: ReadonlyArray<
  (compiled: CompiledDesignSystem) => Files | Promise<Files>
> = [guide, designFile, componentFiles, themeFiles, tokenFiles, license]

/** Not just "LICENSE", because that would look like the licence of the design. */
const LICENSE_FILE = "LICENSE-shadcn-ui.md"

/**
 * Makes a zip with what `shadcn add` would write into a project, for people who
 * copy the files themselves, and with the design in other forms.
 */
export const zipExporter: Exporter<Uint8Array<ArrayBuffer>> = {
  id: "zip",
  export: async (compiled) => {
    const files = await Promise.all(CONTENTS.map((write) => write(compiled)))
    return zipSync(
      Object.fromEntries(
        files
          .flatMap((group) => Object.entries(group))
          .map(([path, text]) => [path, strToU8(text)])
      )
    )
  },
}

function guide(compiled: CompiledDesignSystem): Files {
  return { "README.md": writeGuide(compiled, LICENSE_FILE) }
}

function designFile({ design }: CompiledDesignSystem): Files {
  return { [DESIGN_FILE_NAME]: writeDesignFile(design) }
}

async function componentFiles({
  components,
  iconLibrary,
}: CompiledDesignSystem): Promise<Files> {
  const files = components.map(async ({ id, source }) => {
    const text = await finishComponent(source, iconLibrary)
    return [`components/ui/${id}.tsx`, text] as const
  })
  return Object.fromEntries(await Promise.all(files))
}

/**
 * Two files, because they go to two places: CSS only allows an `@import` at the
 * top of a file, and the theme has to be at the end to win over what is there.
 */
function themeFiles({ tokens, fonts }: CompiledDesignSystem): Files {
  const theme = { "theme.css": writeTheme(tokens, fonts) }
  if (fonts.fonts.length === 0) return theme
  return {
    "fonts.css":
      "/* The fonts of your design system. Keep them at the very top of your CSS file. */\n" +
      fontImports(fonts.fonts),
    ...theme,
  }
}

/** For Figma. */
function tokenFiles({ design, catalog }: CompiledDesignSystem): Files {
  const { files } = figmaTokens(design, catalog)
  return Object.fromEntries(
    files.map(({ name, content }) => [`tokens/${name}`, content])
  )
}

function license({ catalog }: CompiledDesignSystem): Files {
  return { [LICENSE_FILE]: getLicense(catalog.version) }
}
