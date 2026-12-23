import type { ReactNode } from "react"
import { startingStyle } from "@/domain/starting-style"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { Lead } from "./note-list"

interface ProjectNeedsProps {
  /** What to do in a project without shadcn/ui, as a sentence. */
  readonly setUp: ReactNode
}

/** The note on what a project needs for the components. */
export function ProjectNeeds({ setUp }: ProjectNeedsProps) {
  const { catalog } = useDesignStore()
  const style = useDesign((design) => startingStyle(design, catalog).label)

  return (
    <li>
      <Lead>Your project needs:</Lead>
      <ul className="mt-1 grid list-[circle] gap-1 pl-4">
        <li>
          shadcn/ui. {setUp} Choose Base UI and {style}.
        </li>
        <li>
          Base UI. In a project with Radix, code that uses the replaced
          components can stop working.
        </li>
        <li>
          Tailwind CSS v4. With v3, the project no longer builds afterwards.
        </li>
      </ul>
    </li>
  )
}
