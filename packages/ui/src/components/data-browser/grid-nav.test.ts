import { describe, expect, test } from "bun:test"
import { cellId, clampCell, flipHorizontal, moveCell, pageRange, rangeAround, type GridCell } from "./grid-nav"

const bounds = { rows: 100, cols: 5, pageRows: 10 }

describe("moveCell", () => {
  const cases: [GridCell, string, { ctrlKey?: boolean; metaKey?: boolean }, GridCell | null][] = [
    [{ row: 5, col: 2 }, "ArrowUp", {}, { row: 4, col: 2 }],
    [{ row: 0, col: 2 }, "ArrowUp", {}, { row: 0, col: 2 }],
    [{ row: 5, col: 2 }, "ArrowDown", {}, { row: 6, col: 2 }],
    [{ row: 99, col: 2 }, "ArrowDown", {}, { row: 99, col: 2 }],
    [{ row: 5, col: 0 }, "ArrowLeft", {}, { row: 5, col: 0 }],
    [{ row: 5, col: 4 }, "ArrowRight", {}, { row: 5, col: 4 }],
    [{ row: 5, col: 2 }, "Home", {}, { row: 5, col: 0 }],
    [{ row: 5, col: 2 }, "End", {}, { row: 5, col: 4 }],
    [{ row: 5, col: 2 }, "Home", { ctrlKey: true }, { row: 0, col: 0 }],
    [{ row: 5, col: 2 }, "End", { metaKey: true }, { row: 99, col: 4 }],
    [{ row: 5, col: 2 }, "ArrowDown", { metaKey: true }, { row: 99, col: 2 }],
    [{ row: 5, col: 2 }, "PageUp", {}, { row: 0, col: 2 }],
    [{ row: 50, col: 2 }, "PageUp", {}, { row: 40, col: 2 }],
    [{ row: 95, col: 2 }, "PageDown", {}, { row: 99, col: 2 }],
    [{ row: 5, col: 2 }, "a", {}, null],
    [{ row: 5, col: 2 }, "Enter", {}, null],
    [{ row: 500, col: -3 }, "ArrowRight", {}, { row: 99, col: 1 }],
    [{ row: Number.NaN, col: Number.NaN }, "ArrowDown", {}, { row: 1, col: 0 }],
  ]
  test.each(cases)("%p %p %p", (cell, key, mods, expected) => {
    expect(moveCell(cell, { key, ...mods }, bounds)).toEqual(expected)
  })

  test("an empty grid handles nothing", () => {
    expect(moveCell({ row: 0, col: 0 }, { key: "ArrowDown" }, { rows: 0, cols: 3, pageRows: 10 })).toBeNull()
    expect(moveCell({ row: 0, col: 0 }, { key: "ArrowDown" }, { rows: 3, cols: 0, pageRows: 10 })).toBeNull()
  })

  test("a bad page step moves one row", () => {
    expect(moveCell({ row: 5, col: 0 }, { key: "PageDown" }, { rows: 10, cols: 1, pageRows: Number.NaN })).toEqual({
      row: 6,
      col: 0,
    })
  })
})

describe("clampCell and flipHorizontal", () => {
  test("clamp", () => {
    expect(clampCell({ row: -1, col: 9 }, { rows: 3, cols: 2 })).toEqual({ row: 0, col: 1 })
    expect(clampCell({ row: 2, col: 2 }, { rows: 0, cols: 0 })).toEqual({ row: 0, col: 0 })
  })
  test("flip", () => {
    expect(flipHorizontal("ArrowLeft", true)).toBe("ArrowRight")
    expect(flipHorizontal("ArrowRight", true)).toBe("ArrowLeft")
    expect(flipHorizontal("ArrowLeft", false)).toBe("ArrowLeft")
    expect(flipHorizontal("ArrowUp", true)).toBe("ArrowUp")
  })
})

describe("rangeAround", () => {
  test("a loaded row needs nothing", () => {
    expect(rangeAround(10, 0, 50, 1000, 50)).toBeNull()
  })
  test("moving below the window starts a window at the row", () => {
    expect(rangeAround(50, 0, 50, 1000, 50)).toEqual({ start: 50, end: 100 })
  })
  test("moving above the window ends a window at the row", () => {
    expect(rangeAround(49, 50, 50, 1000, 50)).toEqual({ start: 0, end: 50 })
    expect(rangeAround(120, 200, 50, 1000, 50)).toEqual({ start: 71, end: 121 })
  })
  test("the window never passes the end", () => {
    expect(rangeAround(999, 0, 50, 1000, 50)).toEqual({ start: 950, end: 1000 })
    expect(rangeAround(5000, 0, 50, 1000, 50)).toEqual({ start: 950, end: 1000 })
  })
  test("an empty table needs nothing", () => {
    expect(rangeAround(0, 0, 0, 0, 50)).toBeNull()
  })
  test("short tables", () => {
    expect(rangeAround(3, 10, 2, 12, 50)).toEqual({ start: 0, end: 12 })
  })
})

describe("pageRange", () => {
  test("next and previous", () => {
    expect(pageRange(0, 120, 50, 1)).toEqual({ start: 50, end: 100 })
    expect(pageRange(100, 120, 50, 1)).toBeNull()
    expect(pageRange(100, 120, 50, -1)).toEqual({ start: 50, end: 100 })
    expect(pageRange(20, 120, 50, -1)).toEqual({ start: 0, end: 50 })
    expect(pageRange(0, 120, 50, -1)).toBeNull()
  })
  test("hostile numbers", () => {
    expect(pageRange(Number.NaN, 10, 0, 1)).toEqual({ start: 1, end: 2 })
    expect(pageRange(0, Number.NaN, 50, 1)).toBeNull()
  })
})

test("cellId is stable", () => {
  expect(cellId("g", { row: 3, col: 1 })).toBe("g-r3-c1")
})
