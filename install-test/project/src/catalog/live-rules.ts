import { createContext } from "react"

/**
 * The examples of the preview page find out here which rules there are: an old
 * version of shadcn's files can have other variants. An installed component does
 * not have the names of its rules, so the test puts them into the address.
 */
export const RulesContext = createContext<Readonly<Record<string, string>>>(
  Object.fromEntries(
    new URLSearchParams(window.location.search)
      .getAll("rule")
      .map((id) => [id, ""])
  )
)
