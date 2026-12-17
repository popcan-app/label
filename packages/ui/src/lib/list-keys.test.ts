import { expect, test } from "bun:test"
import { moveListFocus, nextIndex } from "./list-keys"

test("arrows, Home and End stay inside the list", () => {
  expect(nextIndex("ArrowDown", -1, 3)).toBe(0)
  expect(nextIndex("ArrowDown", 2, 3)).toBe(2)
  expect(nextIndex("ArrowUp", 0, 3)).toBe(0)
  expect(nextIndex("ArrowUp", 2, 3)).toBe(1)
  expect(nextIndex("Home", 2, 3)).toBe(0)
  expect(nextIndex("End", 0, 3)).toBe(2)
})

test("other keys and an empty list do nothing", () => {
  expect(nextIndex("a", 1, 3)).toBeNull()
  expect(nextIndex("ArrowDown", 0, 0)).toBeNull()
})

class FakeInput {
  type = "search"
}

function press(key: string, extra: object, active: unknown, target: unknown = active) {
  const focused: string[] = []
  const rows = ["a", "b"].map((id) => ({ id, focus: () => focused.push(id) }))
  const scope = globalThis as Record<string, unknown>
  const before = { document: scope["document"], HTMLInputElement: scope["HTMLInputElement"] }
  Object.assign(scope, { document: { activeElement: active === "a" ? rows[0] : active }, HTMLInputElement: FakeInput })
  try {
    moveListFocus(
      {
        key,
        target,
        currentTarget: { querySelectorAll: () => rows },
        preventDefault: () => {},
        nativeEvent: { isComposing: false },
        ...extra,
      } as never,
      "x",
    )
  } finally {
    Object.assign(scope, before)
  }
  return focused
}

test("arrow down leaves the search field, but not while a word is composed or text is selected", () => {
  const field = new FakeInput()
  expect(press("ArrowDown", {}, field)).toEqual(["a"])
  expect(press("ArrowDown", {}, "a")).toEqual(["b"])
  expect(press("ArrowDown", { nativeEvent: { isComposing: true } }, field)).toEqual([])
  expect(press("ArrowDown", { shiftKey: true }, field)).toEqual([])
  expect(press("End", {}, field)).toEqual([])
})
