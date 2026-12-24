import type { ReactNode } from "react"

/** Why something is not possible. Screen readers read it as soon as it is there. */
export function ErrorNote({ children }: { readonly children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-lg border border-destructive/40 p-3 wrap-break-word"
    >
      {children}
    </p>
  )
}
