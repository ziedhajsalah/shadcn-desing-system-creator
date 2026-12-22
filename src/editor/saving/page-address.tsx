import { useNavigate } from "@tanstack/react-router"
import { useEffect } from "react"
import { useDesign } from "@/editor/state/editor-context"
import { useSaveState, useSaving } from "./saving-context"

/** Keeps the address and the title of the page in line with the design. */
export function PageAddress() {
  const { designId } = useSaving()
  const navigate = useNavigate()
  const isStored = useSaveState((state) => state.isStored)
  const name = useDesign((design) => design.name)

  // Once the design is stored, what it started from has no place in the address.
  // It would start the design again after someone has deleted it.
  useEffect(() => {
    if (!isStored) return
    void navigate({
      to: "/editor",
      search: { design: designId },
      replace: true,
      resetScroll: false,
      ignoreBlocker: true,
    })
  }, [isStored, designId, navigate])

  // For bookmarks, the browser's history and tabs next to each other.
  useEffect(() => {
    const { title } = document
    document.title = `${name} – ${title}`
    return () => {
      document.title = title
    }
  }, [name])

  return null
}
