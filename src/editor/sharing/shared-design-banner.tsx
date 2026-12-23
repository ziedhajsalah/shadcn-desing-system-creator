import { LinkIcon } from "lucide-react"
import { useSaveState } from "@/editor/saving/saving-context"
import { useDesignStore } from "@/editor/state/editor-context"

interface SharedDesignBannerProps {
  /** Null for a design that does not come from a link. */
  readonly nameInLink: string | null
  readonly className?: string
}

/**
 * Says that the design comes from a link, until a copy of it is saved. While that
 * does not work, `SaveNotice` says so, and this would contradict it.
 */
export function SharedDesignBanner({
  nameInLink,
  className,
}: SharedDesignBannerProps) {
  const { name } = useDesignStore().getInitialState().design
  const isWaiting = useSaveState(
    ({ isStored, problem }) => !isStored && !problem
  )
  return (
    // Always there: it has a place in the grid of the editor.
    <div role="status" className={className}>
      {nameInLink !== null && isWaiting && (
        <p className="flex items-start gap-2.5 border-b bg-muted/50 px-4 py-2">
          <LinkIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          <span className="min-w-0 wrap-break-word">
            <strong className="font-medium">
              You’re viewing a shared design.
            </strong>{" "}
            Your first change saves a copy in this browser.
            {name !== nameInLink &&
              ` You already have a design called “${nameInLink}”, so this one is “${name}” here.`}
          </span>
        </p>
      )}
    </div>
  )
}
