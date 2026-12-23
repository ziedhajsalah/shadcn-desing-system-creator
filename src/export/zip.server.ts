import { strToU8, zipSync } from "fflate"
import { fontImports, writeTheme } from "@/domain/theme-css"
import type { CompiledDesignSystem, Exporter } from "@/export/exporter.server"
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
> = [componentFiles, themeFiles]

/**
 * Makes a zip with what `shadcn add` would write into a project, for people who
 * copy the files themselves.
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

async function componentFiles({
  components,
}: CompiledDesignSystem): Promise<Files> {
  const files = components.map(
    async ({ id, source }) =>
      [`components/ui/${id}.tsx`, await finishComponent(source)] as const
  )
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
