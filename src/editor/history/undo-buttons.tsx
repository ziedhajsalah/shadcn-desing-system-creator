import { Redo2Icon, Undo2Icon } from "lucide-react"
import type { ReactNode } from "react"
import { useStore } from "zustand"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { ActionButton } from "@/editor/controls/action-button"
import { useDesignStore } from "@/editor/state/editor-context"

export function UndoButtons() {
  const store = useDesignStore()
  const canUndo = useStore(store, ({ past }) => past.length > 0)
  const canRedo = useStore(store, ({ future }) => future.length > 0)
  const [undoKeys, redoKeys] = isApple()
    ? ["⌘Z", "⇧⌘Z"]
    : ["Ctrl+Z", "Ctrl+Shift+Z"]

  return (
    <div className="flex gap-0.5">
      <IconButton
        label="Undo"
        keys={undoKeys}
        keyNames="Control+Z Meta+Z"
        isAvailable={canUndo}
        onClick={store.undo}
      >
        <Undo2Icon />
      </IconButton>
      <IconButton
        label="Redo"
        keys={redoKeys}
        keyNames="Control+Shift+Z Meta+Shift+Z Control+Y"
        isAvailable={canRedo}
        onClick={store.redo}
      >
        <Redo2Icon />
      </IconButton>
    </div>
  )
}

interface IconButtonProps {
  readonly label: string
  /** The shortcut, as people on this computer write it. */
  readonly keys: string
  /** The shortcuts, for `aria-keyshortcuts`. */
  readonly keyNames: string
  readonly isAvailable: boolean
  readonly onClick: () => void
  readonly children: ReactNode
}

function IconButton({
  label,
  keys,
  keyNames,
  isAvailable,
  onClick,
  children,
}: IconButtonProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <ActionButton
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            aria-keyshortcuts={keyNames}
            disabled={!isAvailable}
            onClick={onClick}
          />
        }
      >
        {children}
      </TooltipTrigger>
      <TooltipContent>
        {label} <span className="opacity-70">{keys}</span>
      </TooltipContent>
    </Tooltip>
  )
}

function isApple(): boolean {
  return /Mac|iPhone|iPad/.test(navigator.userAgent)
}
