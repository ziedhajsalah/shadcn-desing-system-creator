import { installPackagesCommand } from "@/catalog/component-packages"
import { iconLibraries } from "@/catalog/icon-libraries"
import { changedComponents } from "@/domain/changed-components"
import { findOutsideSrgb } from "@/domain/color/find-outside-srgb"
import { DESIGN_FILE_NAME } from "@/domain/design-file"
import { figmaTokens } from "@/domain/figma-tokens"
import { startingStyle } from "@/domain/starting-style"
import { themeFonts } from "@/domain/theme-fonts"
import type { CompiledDesignSystem } from "@/export/exporter.server"
import { inlineCode, list, plainText } from "@/export/guide/markdown.server"
import { colorTable, sharedTable } from "@/export/guide/theme-tables.server"
import { APP_NAME } from "@/lib/app-name"
import { listNames } from "@/lib/list-names"

/**
 * Writes the guide of the zip, in Markdown. Everything in it that comes from the
 * design goes through `plainText` or `inlineCode`.
 *
 * The steps are those of the export dialog, in `editor/export/zip-output.tsx`.
 */
export function writeGuide(
  compiled: CompiledDesignSystem,
  licenseFile: string
): string {
  const sections = [
    `# ${plainText(compiled.design.name)}`,
    describeDesign(compiled),
    `The component files come from shadcn/ui, and its licence is in \`${licenseFile}\`.`,
    "## Add it to a project",
    installSteps(compiled),
    "## What your project needs",
    projectNeeds(compiled),
    "## Open the design again",
    `In ${APP_NAME}, choose “Open a file…” and then \`${DESIGN_FILE_NAME}\`. It opens as a new design, and the ones that you have there stay as they are.`,
    "## Import the theme into Figma",
    "Open the Variables view, create a collection, and drag both files in `tokens` into it at the same time. They become its modes Light and Dark.",
    figmaNotes(compiled),
    "## The theme",
    describeTheme(compiled),
    "### Colours",
    colorTable(compiled),
    "### Radius, spacing, fonts and shadows",
    sharedTable(compiled),
  ]
  return `${sections.join("\n\n")}\n`
}

function describeDesign({ design, catalog }: CompiledDesignSystem): string {
  const { label } = startingStyle(design, catalog)
  const components = changedComponents(design, catalog)
  const changes = [
    changesTheme(design) && "the theme",
    components.length > 0 && `these components: ${components.join(", ")}`,
  ].filter(Boolean)

  const start = `A design for [shadcn/ui](https://ui.shadcn.com), made with ${APP_NAME}.`
  return changes.length === 0
    ? `${start} It is shadcn’s ${label} style, without changes.`
    : `${start} It starts from shadcn’s ${label} style, and changes ${changes.join(" and ")}.`
}

function installSteps({
  fonts: { fonts },
  iconLibrary,
}: CompiledDesignSystem): string {
  const cssFile =
    "your CSS file, which is `src/index.css` with Vite and `app/globals.css` with Next.js"
  const addTheme =
    fonts.length > 0
      ? `Paste the text of \`fonts.css\` at the very top of ${cssFile}. Then paste the text of \`theme.css\` at the end of the same file.`
      : `Paste the text of \`theme.css\` at the end of ${cssFile}.`

  return `1. **Install the packages.** Run this in the folder of your project:

   \`\`\`sh
   ${installPackagesCommand({ iconLibrary, fonts })}
   \`\`\`

2. **Copy the component files.** Copy the files in \`components/ui\` to \`src/components/ui\` with Vite, or to \`components/ui\` with Next.js. They replace your own files for these components.

3. **Add the theme.** ${addTheme} If you have pasted an earlier version, replace it.`
}

function projectNeeds({
  design,
  catalog,
  fonts: { fonts },
  iconLibrary,
}: CompiledDesignSystem): string {
  const { label } = startingStyle(design, catalog)
  const missingFonts = listNames(
    themeFonts(design, catalog, "all")
      .fonts.filter((font) => !fonts.includes(font))
      .map((font) => font.label)
  )

  return list([
    `shadcn/ui. If it is not set up yet, run \`npx shadcn@latest init\` first. Choose Base UI and ${label}.`,
    "Base UI. In a project with Radix, code that uses the replaced components can stop working.",
    "Tailwind CSS v4. With v3, the project no longer builds afterwards.",
    ...(missingFonts
      ? [
          `${missingFonts}, which a new ${label} project already has. If yours was made with another style, download the zip again and tick “Include ${missingFonts}”.`,
        ]
      : []),
    `${iconLibraries[iconLibrary].label}, for the icons in the component files. A new ${label} project has it. If yours has other icons, the install command in ${APP_NAME} uses those.`,
  ])
}

function figmaNotes({ design, catalog, tokens }: CompiledDesignSystem): string {
  const { leftOut } = figmaTokens(design, catalog)
  const outsideSrgb = findOutsideSrgb(tokens)
  const listVariables = (ids: ReadonlyArray<string>) =>
    ids.map((id) => inlineCode(`--${id}`)).join(", ")

  return list([
    "You need a paid or Education plan: Figma’s free one has no modes.",
    "If Dark comes first, right-click Light and choose “Set as default”.",
    "To update later, right-click each mode and choose “Import mode”.",
    "The files have the colours, radius, spacing and fonts. Components, their states and shadows are not included.",
    ...(leftOut.length > 0
      ? [
          `Also not included: ${listVariables(leftOut)}. Figma has nothing for such a value.`,
        ]
      : []),
    ...(outsideSrgb.length > 0
      ? [
          `Figma only imports sRGB colours, so it gets the nearest one for ${listVariables(outsideSrgb)}.`,
        ]
      : []),
  ])
}

function describeTheme({ design, catalog }: CompiledDesignSystem): string {
  const { label } = startingStyle(design, catalog)
  return changesTheme(design)
    ? `A value that is not marked as changed is that of ${label}.`
    : `These are the values of ${label}.`
}

function changesTheme({ tokens }: CompiledDesignSystem["design"]): boolean {
  return Object.values(tokens).some((edits) => Object.keys(edits).length > 0)
}
