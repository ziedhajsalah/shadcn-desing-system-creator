import { FolderOpenIcon } from "lucide-react"
import { useRef } from "react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useOpenFile } from "@/saved-designs/use-open-file"
import type { DesignRepository } from "@/storage/design-repository"

interface OpenFileButtonProps {
  readonly repository: DesignRepository
  readonly className?: string
}

/** Opens a design from the zip that someone downloaded earlier, or got. */
export function OpenFileButton({ repository, className }: OpenFileButtonProps) {
  const button = useRef<HTMLButtonElement>(null)
  const { chooseFile, picker } = useOpenFile(repository, button)
  return (
    <>
      <Button
        ref={button}
        variant="outline"
        // It does nothing without JavaScript.
        className={cn("noscript:hidden", className)}
        onClick={chooseFile}
      >
        <FolderOpenIcon data-icon="inline-start" />
        Open a file…
      </Button>
      {picker}
    </>
  )
}
