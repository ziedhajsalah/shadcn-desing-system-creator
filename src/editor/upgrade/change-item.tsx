import type { ReactNode } from "react"

interface ChangeItemProps {
  /** Such as "Button, Size default". */
  readonly name: string
  readonly note?: ReactNode
  /** What was there and is gone, and what is new. Null for nothing. */
  readonly removed?: ReactNode
  readonly added?: ReactNode
}

/** One thing that an upgrade changes, with what goes and what comes. */
export function ChangeItem({ name, note, removed, added }: ChangeItemProps) {
  return (
    <li className="grid gap-1.5 px-3 py-2.5">
      <h4 className="font-medium">{name}</h4>
      {note && <p className="text-muted-foreground">{note}</p>}
      {(removed || added) && (
        <div className="grid gap-0.5">
          {removed && (
            <ChangeLine sign="−" label="Removed">
              {removed}
            </ChangeLine>
          )}
          {added && (
            <ChangeLine sign="+" label="Added">
              {added}
            </ChangeLine>
          )}
        </div>
      )}
    </li>
  )
}

interface ChangeLineProps {
  readonly sign: string
  /** What screen readers say for the sign. */
  readonly label: string
  readonly children: ReactNode
}

function ChangeLine({ sign, label, children }: ChangeLineProps) {
  return (
    <p className="grid grid-cols-[1ch_minmax(0,1fr)] gap-2 font-mono text-xs/5">
      <span aria-hidden className="text-muted-foreground">
        {sign}
      </span>
      <span className="wrap-anywhere">
        <span className="sr-only">{label}: </span>
        {children}
      </span>
    </p>
  )
}
