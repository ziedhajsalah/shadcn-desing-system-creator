import { describe, expect, it } from "vitest"
import { undoActionOf } from "./undo-keys"

const press = {
  key: "z",
  code: "KeyZ",
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  altKey: false,
}
const ctrl = { ...press, ctrlKey: true }
const cmd = { ...press, metaKey: true }

describe("undoActionOf", () => {
  it.each([
    ["Ctrl+Z", ctrl, "undo"],
    ["Cmd+Z", cmd, "undo"],
    ["Ctrl+Shift+Z", { ...ctrl, key: "Z", shiftKey: true }, "redo"],
    ["Cmd+Shift+Z", { ...cmd, key: "Z", shiftKey: true }, "redo"],
    ["Ctrl+Y", { ...ctrl, key: "y", code: "KeyY" }, "redo"],
    // On a German keyboard, Z and Y have changed places.
    ["Ctrl+Z, German", { ...ctrl, code: "KeyY" }, "undo"],
    ["Ctrl+Z, Russian", { ...ctrl, key: "я" }, "undo"],

    ["Z", press, null],
    ["Shift+Z", { ...press, key: "Z", shiftKey: true }, null],
    ["Ctrl+Alt+Z", { ...ctrl, altKey: true }, null],
    ["Ctrl+Cmd+Z", { ...ctrl, metaKey: true }, null],
    ["Cmd+Y", { ...cmd, key: "y", code: "KeyY" }, null],
    ["Ctrl+X", { ...ctrl, key: "x", code: "KeyX" }, null],
  ])("%s: %s", (_, keys, action) => {
    expect(undoActionOf(keys)).toBe(action)
  })
})
