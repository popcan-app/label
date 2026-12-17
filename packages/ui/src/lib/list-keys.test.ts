import { expect, test } from "bun:test"
import { nextIndex } from "./list-keys"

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
