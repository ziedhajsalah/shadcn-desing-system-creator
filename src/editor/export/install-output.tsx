import { useId } from "react"
import type { ReactNode } from "react"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useCompileProblem } from "@/editor/preview/compiled-design"
import { findPart, nameOf } from "@/editor/rules/find-part"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { CopyButton } from "./copy-button"
import { installCommand } from "./install-command"

/** The command that installs the design, or why there is none. */
export function InstallOutput() {
  const id = useId()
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
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor={id}>Install command</Label>
        <Textarea
          id={id}
          readOnly
          className="max-h-40 min-h-20 font-mono text-xs/relaxed break-all md:text-xs/relaxed"
          value={command.value}
          onFocus={(event) => event.target.select()}
        />
        <CopyButton
          key={command.value}
          label="Copy command"
          text={command.value}
        />
      </div>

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
