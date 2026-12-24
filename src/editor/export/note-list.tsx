import type { ReactNode } from "react"

/** What a person has to know before using an output, as a list of notes. */
export function NoteList({ children }: { readonly children: ReactNode }) {
  return (
    <ul className="grid list-disc gap-2 pl-4 text-muted-foreground marker:text-muted-foreground/60">
      {children}
    </ul>
  )
}

/** The start of a note, which says enough for most people. */
export function Lead({ children }: { readonly children: ReactNode }) {
  return <strong className="font-medium text-foreground">{children}</strong>
}
