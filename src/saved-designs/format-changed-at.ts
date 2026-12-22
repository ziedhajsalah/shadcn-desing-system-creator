const TIME = new Intl.DateTimeFormat("en-GB", { timeStyle: "short" })
const DATE = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" })

/** The time for a change of today, and the date for an older one. */
export function formatChangedAt(changedAt: Date, now: Date): string {
  const isToday = changedAt.toDateString() === now.toDateString()
  return (isToday ? TIME : DATE).format(changedAt)
}
