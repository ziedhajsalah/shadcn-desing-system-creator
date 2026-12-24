import { useEffect, useState } from "react"
import type { DesignRepository } from "@/storage/design-repository"

export type SavedList = Awaited<ReturnType<DesignRepository["list"]>>

/** Also asks again when someone comes back, for example from another tab. */
export function useSavedList(
  repository: DesignRepository,
  firstAnswer: SavedList | null
): SavedList | null {
  const [saved, setSaved] = useState(firstAnswer)
  useEffect(() => {
    const ask = () => void repository.list().then(setSaved)
    ask()
    window.addEventListener("focus", ask)
    return () => window.removeEventListener("focus", ask)
  }, [repository])
  return saved
}
