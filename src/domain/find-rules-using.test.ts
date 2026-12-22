import { expect, it } from "vitest"
import { findRulesUsing } from "@/domain/find-rules-using"

it.each([
  "shadow-md",
  "h-8 shadow-md px-2",
  "h-8\n shadow-md",
  "hover:shadow-md",
  "group-data-[variant=default]/tabs-list:data-active:shadow-md",
  "shadow-md/50",
  "shadow-md/[12%] h-8",
  "shadow-md!",
  "!shadow-md",
  "dark:shadow-md/50!",
])("finds shadow-md in %j", (classes) => {
  expect(
    findRulesUsing("shadow-md", { "cn-card": "h-8", "cn-button": classes })
  ).toEqual(["cn-button"])
})

it.each([
  "",
  "shadow-sm shadow-lg",
  "drop-shadow-md",
  "inset-shadow-md",
  "shadow-md-large",
  "shadow-[0_1px_red]",
  "group-hover/shadow-md:h-8",
  "before:content-['a:shadow-md']",
])("does not find shadow-md in %j", (classes) => {
  expect(findRulesUsing("shadow-md", { "cn-button": classes })).toEqual([])
})
