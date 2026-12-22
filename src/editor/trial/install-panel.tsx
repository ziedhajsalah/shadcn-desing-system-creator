import { useId, useState } from "react"
import { Button } from "@/components/ui/button"
import type { DesignSystem } from "@/domain/design-schema"
import { installCommand } from "@/editor/install-command"

interface InstallPanelProps {
  readonly design: DesignSystem
  /** True while the preview cannot show the design, so it is not finished. */
  readonly hasProblem: boolean
}

export function InstallPanel({ design, hasProblem }: InstallPanelProps) {
  const id = useId()
  if (hasProblem) {
    return <p>Fix the problem with the classes to get the install command.</p>
  }

  const command = installCommand(window.location.origin, design)
  if (!command.ok) return <p>{command.error}</p>

  return (
    <div className="grid grid-cols-1 gap-2">
      <label htmlFor={id}>Install command</label>
      <textarea
        id={id}
        readOnly
        className="min-h-24 rounded-md border bg-background p-2 font-mono text-xs break-all"
        value={command.value}
        onFocus={(event) => event.target.select()}
      />
      {/* The key drops "Copied" as soon as the command changes. */}
      <CopyButton key={command.value} text={command.value} />
    </div>
  )
}

const COPY_MESSAGES = {
  idle: "",
  copied: "Copied.",
  failed: "Could not copy. Select the command and copy it yourself.",
}

function CopyButton({ text }: { readonly text: string }) {
  const [state, setState] = useState<keyof typeof COPY_MESSAGES>("idle")

  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setState("copied")
    } catch {
      // Browsers can refuse, and have no clipboard at all without HTTPS.
      setState("failed")
    }
  }

  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" onClick={copy}>
        Copy command
      </Button>
      <span role="status">{COPY_MESSAGES[state]}</span>
    </div>
  )
}
