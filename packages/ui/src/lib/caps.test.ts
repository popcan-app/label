import { describe, expect, test } from "bun:test"
import { capItems, capLeading } from "./caps"

describe("capItems keeps the newest", () => {
  const items = ["a", "b", "c", "d", "e"]
  test.each([
    [3, ["c", "d", "e"], 2],
    [5, items, 0],
    [10, items, 0],
    [0, ["b", "c", "d", "e"], 1],
    [Number.NaN, ["b", "c", "d", "e"], 1],
    [2.7, ["d", "e"], 3],
  ])("max %p", (max, shown, hidden) => {
    expect(capItems(items, max, 4)).toEqual({ shown, hidden })
  })

  test("empty stays empty", () => {
    expect(capItems([], 3, 4)).toEqual({ shown: [], hidden: 0 })
  })
})

describe("capLeading keeps the first", () => {
  test.each([
    [2, ["a", "b"], 3],
    [-1, ["a", "b", "c"], 2],
  ])("max %p", (max, shown, hidden) => {
    expect(capLeading(["a", "b", "c", "d", "e"], max, 3)).toEqual({ shown, hidden })
  })
})
