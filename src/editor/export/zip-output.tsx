import { installPackagesCommand } from "@/catalog/component-packages"
import { iconLibraries } from "@/catalog/icon-libraries"
import { resolveDesign } from "@/domain/resolve-design"
import { startingStyle } from "@/domain/starting-style"
import { themeFonts } from "@/domain/theme-fonts"
import { useCompileProblem } from "@/editor/preview/compiled-design"
import { useCatalog, useDesign } from "@/editor/state/editor-context"
import { CopyField } from "./copy-field"
import { CssFile } from "./css-file"
import type { ExportOutput, OutputPanelProps } from "./export-output"
import { listNames } from "@/lib/list-names"
import { Lead, NoteList } from "./note-list"
import { ProjectNeeds } from "./project-needs"
import { StartingFontsOption } from "./starting-fonts-option"
import { Step } from "./step"
import { UnfinishedDesign } from "./unfinished-design"
import { ZipButton } from "./zip-button"

export const zipOutput: ExportOutput = {
  id: "zip",
  label: "Zip",
  Panel: ZipOutput,
}

/** What the install command brings, as files, and what to do with them. */
function ZipOutput({ fonts: selection, onFontsChange }: OutputPanelProps) {
  const catalog = useCatalog()
  const design = useDesign((current) => current)
  const problem = useCompileProblem()
  if (problem) return <UnfinishedDesign problem={problem} output="the zip" />

  const { fonts } = themeFonts(design, catalog, selection)
  const { iconLibrary } = resolveDesign(design, catalog)
  const style = startingStyle(design, catalog).label
  const components = listNames(catalog.components.map(({ label }) => label))

  return (
    <div className="grid grid-cols-1 gap-5">
      <p>
        The zip has the finished component files and the CSS of the theme, to
        copy into a project yourself. It also has a guide, the tokens for Figma,
        and the design as a file that you can open here again.
      </p>
      <StartingFontsOption
        design={design}
        value={selection}
        onChange={onFontsChange}
      />
      <ZipButton design={design} fonts={selection} />

      <CopyField
        label="1. Install the packages"
        description="Run this in the folder of your project."
        text={installPackagesCommand({ iconLibrary, fonts })}
        copyLabel="Copy command"
      />
      <Step title="2. Copy the component files">
        Copy the files in <code>components/ui</code> to{" "}
        <code>src/components/ui</code> with Vite, or to{" "}
        <code>components/ui</code> with Next.js.
      </Step>
      <Step title="3. Add the theme">
        {fonts.length > 0 ? (
          <>
            Paste the text of <code>fonts.css</code> at the very top of{" "}
            <CssFile /> Then paste the text of <code>theme.css</code> at the end
            of the same file.
          </>
        ) : (
          <>
            Paste the text of <code>theme.css</code> at the end of <CssFile />
          </>
        )}{" "}
        If you have pasted an earlier version, replace it.
      </Step>

      <NoteList>
        <li>
          <Lead>Step 2 replaces your own files for these components:</Lead>{" "}
          {components}.
        </li>
        <li>
          Their icons are from {iconLibraries[iconLibrary].label}, as in a new{" "}
          {style} project. If yours has other icons, the install command uses
          those.
        </li>
        <ProjectNeeds
          setUp={
            <>
              If it is not set up yet, run <code>npx shadcn@latest init</code>{" "}
              first.
            </>
          }
        />
      </NoteList>
    </div>
  )
}
