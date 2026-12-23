import type { ReactNode } from "react"
import { findPart, nameOf } from "@/domain/find-part"
import { themeFonts } from "@/domain/theme-fonts"
import { useCompileProblem } from "@/editor/preview/compiled-design"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { CopyField } from "./copy-field"
import type { ExportOutput, OutputPanelProps } from "./export-output"
import { installCommand } from "./install-command"
import { InstallNotes } from "./install-notes"
import { StartingFontsOption } from "./starting-fonts-option"
import { TooLargeNotice } from "./too-large-notice"

export const installOutput: ExportOutput = {
  id: "install",
  label: "Install command",
  Panel: InstallOutput,
}

/** The command that installs the design, or why there is none. */
function InstallOutput({ showOutput, fonts, onFontsChange }: OutputPanelProps) {
  const { catalog } = useDesignStore()
  const design = useDesign((current) => current)
  const problem = useCompileProblem()

  if (problem) {
    const found = findPart(catalog, problem.ruleId)
    return (
      <NoCommand>
        {found && `${nameOf(found)}: `}
        {problem.message} Fix this to get the install command.
      </NoCommand>
    )
  }

  const command = installCommand(window.location.origin, design, fonts)
  if (!command.ok) {
    return (
      <TooLargeNotice
        size={command.error}
        onShowCss={() => showOutput("css")}
      />
    )
  }

  return (
    <div className="grid grid-cols-1 gap-5">
      <StartingFontsOption
        design={design}
        value={fonts}
        onChange={onFontsChange}
      />
      <CopyField
        label="Install the design"
        description="Run this in the folder of your project."
        text={command.value}
        copyLabel="Copy command"
      />

      <InstallNotes
        hasFonts={themeFonts(design, catalog, fonts).fonts.length > 0}
        onShowCss={() => showOutput("css")}
      />
    </div>
  )
}

/** Something is wrong with the design, and has to be fixed first. */
function NoCommand({ children }: { readonly children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-lg border border-destructive/40 p-3 wrap-break-word"
    >
      {children}
    </p>
  )
}
