import { useEffect, useState } from "react"
import { useDesignStore } from "@/editor/state/editor-context"
import { listenForUndoKeys } from "./undo-keys"

/**
 * Lets the keyboard undo and redo, wherever the focus is. Returns a function that
 * does the same for the page in the preview, where key presses go after a click
 * in it. Call it for each page that loads there.
 */
export function useUndoKeys(): (preview: Window) => void {
  const store = useDesignStore()
  const [listenInPreview] = useState(
    () => (preview: Window) => void listenForUndoKeys(preview, store)
  )
  useEffect(() => listenForUndoKeys(window, store), [store])
  return listenInPreview
}
