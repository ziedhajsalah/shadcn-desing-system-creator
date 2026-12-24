import { describe, expect, it } from "vitest"
import { isThisComputer } from "./is-this-computer"

describe("isThisComputer", () => {
  it.each([
    "http://localhost:3000",
    "http://app.localhost",
    "http://127.0.0.1:3000",
    "http://127.1",
    "http://[::1]:3000",
    "http://0.0.0.0:3000",
  ])("is true for %s", (address) => {
    expect(isThisComputer(new URL(address).hostname)).toBe(true)
  })

  it.each([
    "https://example.com",
    "https://localhost.example.com",
    "https://notlocalhost",
    "https://127.0.0.1.example.com",
    "http://192.168.1.5:3000",
  ])("is false for %s", (address) => {
    expect(isThisComputer(new URL(address).hostname)).toBe(false)
  })
})
