import { useNavigate } from "@tanstack/react-router"
import { useRef, useState } from "react"
import type { ReactNode, RefObject } from "react"
import { getCatalog } from "@/catalog"
import type { DesignRepository } from "@/storage/design-repository"
import type { FileProblem } from "./explain-file-error"
import { FileProblemDialog } from "./file-problem-dialog"
import { openFile } from "./open-file"

interface OpenFile {
  /** Shows the files of the computer. Call it in a click: browsers want that. */
  readonly chooseFile: () => void
  /**
   * Has to be on the page. It shows nothing, until a file cannot be opened. Not in
   * a menu, because that goes away before someone has chosen a file.
   */
  readonly picker: ReactNode
}

/**
 * Opens a design from a file that the person chooses, as a new design in the
 * editor. `button` gets the focus after a message about a file.
 */
export function useOpenFile(
  repository: DesignRepository,
  button: RefObject<HTMLElement | null>
): OpenFile {
  const navigate = useNavigate()
  const input = useRef<HTMLInputElement>(null)
  const [failed, setFailed] = useState<{
    readonly fileName: string
    readonly problem: FileProblem
  } | null>(null)
  // On its own, so that the text stays while the dialog fades out.
  const [isExplaining, setIsExplaining] = useState(false)

  const chooseFile = () => input.current?.click()

  async function open(file: File) {
    const address = await openFile(file, repository, getCatalog)
    if (address.ok) {
      await navigate({ to: "/editor", ...address.value })
      return
    }
    setFailed({ fileName: file.name, problem: address.error })
    setIsExplaining(true)
  }

  return {
    chooseFile,
    picker: (
      <>
        <input
          ref={input}
          type="file"
          hidden
          // Only a help to find it. What is in the file decides.
          accept=".json,application/json"
          onChange={({ target }) => {
            const file = target.files?.[0]
            // Otherwise, nothing happens when someone chooses the same file again.
            target.value = ""
            if (file) void open(file)
          }}
        />
        {failed && (
          <FileProblemDialog
            {...failed}
            isOpen={isExplaining}
            onClose={() => setIsExplaining(false)}
            onChooseAnother={() => {
              setIsExplaining(false)
              chooseFile()
            }}
            finalFocus={button}
          />
        )}
      </>
    ),
  }
}
