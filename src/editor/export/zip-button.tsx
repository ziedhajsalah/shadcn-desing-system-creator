import { DownloadIcon, LoaderCircleIcon } from "lucide-react"
import { useState } from "react"
import type { DesignSystem } from "@/domain/design-schema"
import { toFileName } from "@/domain/file-name"
import type { FontSelection } from "@/domain/theme-fonts"
import { ActionButton } from "@/editor/controls/action-button"
import { ErrorNote } from "./error-note"
import { requestZip } from "./request-zip"
import { saveFile } from "./save-file"

type ZipState =
  | { readonly kind: "idle" }
  | { readonly kind: "working" }
  | {
      readonly kind: "saved"
      readonly fileName: string
      readonly fonts: FontSelection
    }
  | { readonly kind: "failed"; readonly reason: string }

interface ZipButtonProps {
  readonly design: DesignSystem
  readonly fonts: FontSelection
}

/** Downloads the zip. It keeps the focus, to try again after an error. */
export function ZipButton({ design, fonts }: ZipButtonProps) {
  const [state, setState] = useState<ZipState>({ kind: "idle" })
  const isWorking = state.kind === "working"
  // With other fonts, the steps below the button are for another zip.
  const isSaved = state.kind === "saved" && state.fonts === fonts

  async function download() {
    setState({ kind: "working" })
    const zip = await requestZip(design, fonts)
    if (!zip.ok) return setState({ kind: "failed", reason: zip.error })

    const fileName = `${toFileName(design.name)}.zip`
    saveFile(fileName, zip.value)
    setState({ kind: "saved", fileName, fonts })
  }

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <ActionButton disabled={isWorking} onClick={download}>
          {isWorking ? (
            <LoaderCircleIcon
              data-icon="inline-start"
              className="motion-safe:animate-spin"
            />
          ) : (
            <DownloadIcon data-icon="inline-start" />
          )}
          {isWorking ? "Making the zip…" : "Download zip"}
        </ActionButton>
        {/* Always there, because screen readers only read what changes in it. */}
        <span
          role="status"
          className="min-w-0 wrap-anywhere text-muted-foreground"
        >
          {isSaved && `Downloaded ${state.fileName}.`}
        </span>
      </div>
      {state.kind === "failed" && (
        <ErrorNote>Could not make the zip. {state.reason}</ErrorNote>
      )}
    </div>
  )
}
