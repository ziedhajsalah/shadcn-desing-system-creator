import { DownloadIcon } from "lucide-react"
import { Button } from "@/components/ui/button"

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
    const url = URL.createObjectURL(new Blob([content], { type: mediaType }))
    const link = document.createElement("a")
    link.href = url
    link.download = name
    link.click()
    // Not at once: some browsers only start to read the file after this.
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  }

  return (
    <Button size="sm" onClick={download}>
      <DownloadIcon data-icon="inline-start" />
      <span className="sr-only">Download</span> {name}
    </Button>
  )
}
