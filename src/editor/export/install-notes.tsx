import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { startingStyle } from "@/domain/starting-style"
import { useDesign, useDesignStore } from "@/editor/state/editor-context"
import { isThisComputer } from "@/lib/is-this-computer"
import { listNames } from "./list-names"

interface InstallNotesProps {
  /** Whether the command installs fonts. */
  readonly hasFonts: boolean
  readonly onShowCss: () => void
}

/**
 * What a person has to know before running the install command. The CLI warns
 * about none of what the project needs: without it, the install seems to work.
 */
export function InstallNotes({ hasFonts, onShowCss }: InstallNotesProps) {
  const { catalog } = useDesignStore()
  const style = useDesign((design) => startingStyle(design, catalog).label)
  const components = listNames(catalog.components.map(({ label }) => label))

  return (
    <ul className="grid list-disc gap-2 pl-4 text-muted-foreground marker:text-muted-foreground/60">
      {isThisComputer(window.location.hostname) && (
        <li>
          <Lead>Keep this app running until the command has finished.</Lead> The
          command gets the design from this computer, so it does not work on
          another one.
        </li>
      )}
      <li>
        <Lead>It replaces your theme and existing component files:</Lead>{" "}
        {components}. The command asks first. Answer each question with “y”,
        because Enter alone means no.
      </li>
      <li>
        <Lead>Your project needs:</Lead>
        <ul className="mt-1 grid list-[circle] gap-1 pl-4">
          <li>
            shadcn/ui. If it is not set up yet, the command offers to do that.
            Choose Base UI and {style}.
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
      {hasFonts && (
        <li>
          <Lead>With Next.js, the fonts need app/layout.tsx.</Lead> The command
          cannot add them with the Pages Router, to a layout.js, or to a layout
          in a folder such as app/[locale]. If so, add the CSS too, and remove
          any <code>font-family</code> that your CSS file gives{" "}
          <code>body</code>.
          <Button
            variant="outline"
            size="sm"
            className="mt-2 flex text-foreground"
            onClick={onShowCss}
          >
            Show the CSS
          </Button>
        </li>
      )}
      <li>
        Have you pasted the CSS of an earlier version? Remove it first, or it
        still wins over the new theme.
      </li>
    </ul>
  )
}

function Lead({ children }: { readonly children: ReactNode }) {
  return <strong className="font-medium text-foreground">{children}</strong>
}
