import { useNavigate } from "@tanstack/react-router"
import { TriangleAlertIcon } from "lucide-react"
import { useRef, useState } from "react"
import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { useKeepFocus } from "@/editor/controls/use-keep-focus"
import { useDesignStore } from "@/editor/state/editor-context"
import { saveAsNew } from "@/saved-designs/save-as-new"
import type { StorageErrorCode } from "@/storage/design-repository"
import { DESIGN_MENU_ID } from "./design-menu-id"
import { useSaveState, useSaving } from "./saving-context"
import { useScrollPadding } from "./use-scroll-padding"

interface Help {
  readonly text: string
  readonly actions?: ReactNode
}

const COPY_TO_KEEP: Help = {
  text: "Save yours as a copy to keep it.",
  actions: <SaveCopyButton />,
}

const HELP: Readonly<Record<StorageErrorCode, Help>> = {
  full: {
    text: "In another tab, delete a design that you no longer need. Then try again.",
    actions: <TryAgainButton />,
  },
  unavailable: { text: "Your changes are lost when you close this tab." },
  "changed-elsewhere": {
    text: "Save yours as a copy, or go on with the other version. Undo brings yours back.",
    actions: (
      <>
        <SaveCopyButton />
        <OtherVersionButton />
      </>
    ),
  },
  "not-found": COPY_TO_KEEP,
  damaged: COPY_TO_KEEP,
  "newer-version": COPY_TO_KEEP,
}

/** Says why the design is not saved, for as long as that is so. */
export function SaveNotice() {
  const problem = useSaveState((state) => state.problem)
  const keepFocus = useKeepFocus(DESIGN_MENU_ID)
  const bar = useRef<HTMLDivElement>(null)
  useScrollPadding(bar)
  return (
    // Always there: screen readers only announce text that is added to it.
    // In a narrow window the page scrolls, and this stays in view, above the
    // title of the panel.
    <div
      ref={bar}
      aria-live="assertive"
      aria-atomic
      className="sticky top-0 z-20 bg-background"
    >
      {problem && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-destructive/40 bg-destructive/5 px-5 py-2">
          <p className="flex min-w-0 flex-1 basis-80 items-start gap-2.5">
            <TriangleAlertIcon
              aria-hidden
              className="mt-0.5 size-4 shrink-0 text-destructive"
            />
            <span className="min-w-0 wrap-break-word">
              <strong className="font-medium">Not saved.</strong>{" "}
              {problem.message} {HELP[problem.code].text}
            </span>
          </p>
          <div
            key={problem.code}
            ref={keepFocus}
            className="flex flex-wrap gap-2"
          >
            {HELP[problem.code].actions}
          </div>
        </div>
      )}
    </div>
  )
}

function TryAgainButton() {
  const { autosave } = useSaving()
  return (
    <Button variant="outline" size="sm" onClick={autosave.saveNow}>
      Try again
    </Button>
  )
}

function OtherVersionButton() {
  const { autosave } = useSaving()
  return (
    <Button variant="outline" size="sm" onClick={autosave.takeStored}>
      Use the other version
    </Button>
  )
}

function SaveCopyButton() {
  const { repository } = useSaving()
  const designStore = useDesignStore()
  const navigate = useNavigate()
  const [error, setError] = useState("")

  async function save() {
    const { design } = designStore.getState()
    const name = `${design.name} copy`
    const copy = await saveAsNew(repository, { ...design, name })
    if (!copy.ok) {
      setError(copy.error.message)
      return
    }
    // Nothing is lost by leaving now, so do not ask.
    await navigate({
      to: "/editor",
      search: { design: copy.value },
      ignoreBlocker: true,
    })
  }

  return (
    <>
      {error && <p className="self-center text-destructive">{error}</p>}
      <Button variant="outline" size="sm" onClick={save}>
        Save as a copy
      </Button>
    </>
  )
}
