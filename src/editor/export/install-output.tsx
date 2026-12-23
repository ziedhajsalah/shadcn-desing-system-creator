import type { ReactNode } from "react"
import { FONT_TOKEN_IDS } from "@/domain/catalog"
import { hasTokenEdits } from "@/domain/edit-design"
import { findPart, nameOf } from "@/domain/find-part"
import { useCompileProblem } from "@/editor/preview/compiled-design"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { CopyField } from "./copy-field"
import type { ExportOutput, OutputPanelProps } from "./export-output"
import { installCommand } from "./install-command"
import { InstallNotes } from "./install-notes"
import { LeftOutNotice } from "./left-out-notice"
import { TooLargeNotice } from "./too-large-notice"

export const installOutput: ExportOutput = {
  id: "install",
  label: "Install command",
  Panel: InstallOutput,
}

/** The command that installs the design, or why there is none. */
function InstallOutput({ showOutput }: OutputPanelProps) {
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

  const command = installCommand(window.location.origin, design)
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
      {hasTokenEdits(design, FONT_TOKEN_IDS) && (
        <LeftOutNotice
          title="Fonts are not included."
          action="Show the CSS"
          onAction={() => showOutput("css")}
        >
          This design changes fonts, and the command does not install them yet.
          Add the CSS as well: it has them.
        </LeftOutNotice>
      )}
      <CopyField
        label="Install the design"
        description="Run this in the folder of your project."
        text={command.value}
        copyLabel="Copy command"
      />

      <InstallNotes />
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
