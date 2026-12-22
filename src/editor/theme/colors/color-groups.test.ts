import { expect, it } from "vitest"
import { COLOR_TOKEN_IDS } from "@/domain/catalog"
import { COLOR_GROUPS } from "./color-groups"

const colors = COLOR_GROUPS.flatMap((group) => group.colors)

it("has every theme colour once", () => {
  expect(colors.map(({ id }) => id).sort()).toEqual([...COLOR_TOKEN_IDS].sort())
})

it("gives every colour a name of its own", () => {
  expect(new Set(colors.map(({ label }) => label)).size).toBe(colors.length)
})
