import { expect, it } from "vitest"
import { isThisComputer } from "./is-this-computer"

it.each([
  ["http://localhost:3000", true],
  ["http://app.localhost", true],
  ["http://127.0.0.1:3000", true],
  ["http://127.1", true],
  ["http://[::1]:3000", true],
  ["http://0.0.0.0:3000", true],
  ["https://example.com", false],
  ["https://localhost.example.com", false],
  ["https://127.0.0.1.example.com", false],
  ["https://notlocalhost", false],
  // Another computer in the same network can open this one.
  ["http://192.168.1.20:3000", false],
])("%s: %s", (address, expected) => {
  expect(isThisComputer(new URL(address).hostname)).toBe(expected)
})
