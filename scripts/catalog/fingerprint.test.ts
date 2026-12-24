import { expect, it } from "vitest"
import { fingerprint } from "./fingerprint"

const SOURCE = `"use client"

import { cn } from "cn"

export function Badge() {
  return <span className={cn("cn-badge")} />
}
`

it("is the same when only an import is another one", () => {
  const moved = SOURCE.replace(`"cn"\n`, `"@/lib/utils"\n`)

  expect(moved).not.toBe(SOURCE)
  expect(fingerprint("badge.tsx", moved)).toBe(fingerprint("badge.tsx", SOURCE))
})

it("is the same when there is one import more", () => {
  const imports = `import { cn } from "cn"\n`
  const more = SOURCE.replace(imports, `${imports}\nimport "react"\n`)

  expect(more).not.toBe(SOURCE)
  expect(fingerprint("badge.tsx", more)).toBe(fingerprint("badge.tsx", SOURCE))
})

it("is another one when the code is", () => {
  const changed = SOURCE.replace("<span", "<strong")

  expect(changed).not.toBe(SOURCE)
  expect(fingerprint("badge.tsx", changed)).not.toBe(
    fingerprint("badge.tsx", SOURCE)
  )
})
