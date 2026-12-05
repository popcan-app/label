import { describe, expect, test } from "bun:test"
import { blockedShare, findExit, formatShare, moveItem, replaceRule, type RoutingRule } from "./routing"

describe("moveItem", () => {
  const items = ["a", "b", "c"]

  test.each([
    [0, 1, ["b", "a", "c"]],
    [2, -1, ["a", "c", "b"]],
    [1, -1, ["b", "a", "c"]],
  ])("moves index %d by %d", (index, delta, expected) => {
    expect(moveItem(items, index, delta)).toEqual(expected)
  })

  test.each([
    [0, -1],
    [2, 1],
    [5, 1],
    [-1, 1],
    [0.5, 1],
    [0, Number.NaN],
  ])("leaves the order alone for index %d and delta %d", (index, delta) => {
    expect(moveItem(items, index, delta)).toEqual(items)
  })

  test("never mutates its input", () => {
    const input = ["a", "b"]
    moveItem(input, 0, 1)
    expect(input).toEqual(["a", "b"])
  })
})

describe("blockedShare", () => {
  test.each([
    [12408, 1932, 15.6],
    [0, 0, 0],
    [10, 20, 100],
    [10, -1, 0],
    [Number.NaN, 1, 0],
    [Number.POSITIVE_INFINITY, 1, 0],
  ])("total %d blocked %d is %d%%", (total, blocked, share) => {
    expect(blockedShare(total, blocked)).toBe(share)
  })

  test("formats one decimal in a fixed locale", () => {
    expect(formatShare(15.6)).toBe("15.6")
    expect(formatShare(Number.NaN)).toBe("0")
  })
})

describe("exits and rules", () => {
  test("an unknown exit falls back to its id", () => {
    expect(findExit([{ id: "direct", label: "Direct" }], "gone")).toEqual({
      id: "gone",
      label: "gone",
      tone: "neutral",
    })
  })

  test("replaceRule swaps by id", () => {
    const rules: RoutingRule[] = [
      { id: "a", enabled: true, conditions: [], exitId: "direct" },
      { id: "b", enabled: true, conditions: [], exitId: "direct" },
    ]
    expect(replaceRule(rules, { ...rules[1]!, enabled: false }).map((r) => r.enabled)).toEqual([true, false])
  })
})
