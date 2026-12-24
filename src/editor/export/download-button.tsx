import { DownloadIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { saveFile } from "./save-file"

interface DownloadButtonProps {
  /** Of the file, such as "Light.tokens.json". */
  readonly name: string
  readonly content: string
  /** Such as "application/json". */
  readonly mediaType: string
}

/** Saves a file that the browser makes itself. */
export function DownloadButton({
  name,
  content,
  mediaType,
}: DownloadButtonProps) {
  function download() {
    saveFile(name, new Blob([content], { type: mediaType }))
  }

  return (
    <Button size="sm" onClick={download}>
      <DownloadIcon data-icon="inline-start" />
      <span className="sr-only">Download</span> {name}
    </Button>
  )
}
