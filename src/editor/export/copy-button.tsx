import { CheckIcon, CopyIcon } from "lucide-react"
import { useState } from "react"
import { Button } from "@/components/ui/button"

const MESSAGES = {
  idle: "",
  copied: "Copied.",
  failed: "Could not copy. Select the text and copy it yourself.",
}

interface CopyButtonProps {
  /** What the button says, such as "Copy command". */
  readonly label: string
  readonly text: string
}

/** Give it the text as its key, so that "Copied" goes away when that changes. */
export function CopyButton({ label, text }: CopyButtonProps) {
  const [state, setState] = useState<keyof typeof MESSAGES>("idle")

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
    <div className="ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
      <span role="status">{MESSAGES[state]}</span>
      <Button size="sm" onClick={copy}>
        {state === "copied" ? (
          <CheckIcon data-icon="inline-start" />
        ) : (
          <CopyIcon data-icon="inline-start" />
        )}
        {label}
      </Button>
    </div>
  )
}
