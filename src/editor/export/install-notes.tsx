import { Button } from "@/components/ui/button"
import { useDesignStore } from "@/editor/state/editor-context"
import { isThisComputer } from "@/lib/is-this-computer"
import { listNames } from "@/lib/list-names"
import { Lead, NoteList } from "./note-list"
import { ProjectNeeds } from "./project-needs"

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
  const components = listNames(catalog.components.map(({ label }) => label))

  return (
    <NoteList>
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
      <ProjectNeeds setUp="If it is not set up yet, the command offers to do that." />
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
    </NoteList>
  )
}
