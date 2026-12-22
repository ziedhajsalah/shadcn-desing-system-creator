import type { ReactNode } from "react"
import { FONT_TOKEN_IDS } from "@/domain/catalog"
import { hasTokenEdits } from "@/domain/edit-design"
import { useCompileProblem } from "@/editor/preview/compiled-design"
import { findPart, nameOf } from "@/editor/rules/find-part"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { CopyField } from "./copy-field"
import type { ExportOutput, OutputPanelProps } from "./export-output"
import { installCommand } from "./install-command"
import { LeftOutNotice } from "./left-out-notice"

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
  if (!command.ok) return <NoCommand>{command.error}</NoCommand>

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

      <ul className="grid list-disc gap-1.5 pl-4 text-muted-foreground marker:text-muted-foreground/60">
        <li>
          <strong className="font-medium text-foreground">
            Keep this app running until the command has finished.
          </strong>{" "}
          The command gets the design from this computer, so it does not work on
          another one.
        </li>
        <li>Your project needs shadcn/ui with Base UI, and Tailwind CSS v4.</li>
        <li>
          The command asks before it replaces components that you already have.
        </li>
        <li>
          Have you pasted the CSS of an earlier version? Remove it first, or it
          still wins over the new theme.
        </li>
      </ul>
    </div>
  )
}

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
