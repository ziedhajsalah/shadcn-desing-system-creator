import { useEffect, useEffectEvent, useRef } from "react"

interface ChangeSeriesOptions {
  readonly value: string
  readonly onChange: (value: string) => void
  readonly onChangeEnd: () => void
}

interface ChangeSeries {
  readonly change: (value: string) => void
  readonly end: () => void
}

/**
 * Groups changes, so that one drag can be one undo step.
 *
 * `change` skips a value that is not new. `end` can be called for everything
 * that may finish a change: `onChangeEnd` runs only if something did change.
 */
export function useChangeSeries({
  value,
  onChange,
  onChangeEnd,
}: ChangeSeriesOptions): ChangeSeries {
  // The last change of the series, or null when there is none. During a fast
  // drag it is newer than `value`, which waits for the next render.
  const latest = useRef<string | null>(null)

  function change(next: string) {
    if (next === (latest.current ?? value)) return
    latest.current = next
    onChange(next)
  }

  function end() {
    if (latest.current === null) return
    latest.current = null
    onChangeEnd()
  }

  // A drag can lose its slider, for example when a shortcut opens another panel.
  const endOnUnmount = useEffectEvent(end)
  useEffect(() => () => endOnUnmount(), [])

  return { change, end }
}
