/** Marks what differs from the starting style. */
export function ChangedDot() {
  return (
    <>
      <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary" />
      <span className="sr-only">changed</span>
    </>
  )
}
