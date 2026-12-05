import { describe, expect, test } from "bun:test"
import {
  ariaSortOf,
  formatCount,
  nextSort,
  pageInfo,
  selectionOf,
  selectAll,
  toggleAll,
  toggleOne,
  type SortState,
} from "./table"

const sortCases: [SortState | null | undefined, string, SortState | null][] = [
  [null, "name", { column: "name", direction: "asc" }],
  [undefined, "name", { column: "name", direction: "asc" }],
  [{ column: "name", direction: "asc" }, "name", { column: "name", direction: "desc" }],
  [{ column: "name", direction: "desc" }, "name", null],
  [{ column: "size", direction: "desc" }, "name", { column: "name", direction: "asc" }],
]

describe("nextSort", () => {
  test.each(sortCases)("%p on %s", (current, column, expected) => {
    expect(nextSort(current, column)).toEqual(expected)
  })
})

describe("ariaSortOf", () => {
  test("names the direction only for the sorted column", () => {
    expect(ariaSortOf({ column: "a", direction: "asc" }, "a")).toBe("ascending")
    expect(ariaSortOf({ column: "a", direction: "desc" }, "a")).toBe("descending")
    expect(ariaSortOf({ column: "a", direction: "asc" }, "b")).toBe("none")
    expect(ariaSortOf(null, "a")).toBe("none")
  })
})

describe("pageInfo", () => {
  test.each([
    [1, 10, 25, { page: 1, pageCount: 3, from: 1, to: 10, total: 25, hasPrevious: false, hasNext: true }],
    [3, 10, 25, { page: 3, pageCount: 3, from: 21, to: 25, total: 25, hasPrevious: true, hasNext: false }],
    [9, 10, 25, { page: 3, pageCount: 3, from: 21, to: 25, total: 25, hasPrevious: true, hasNext: false }],
    [1, 10, 0, { page: 1, pageCount: 1, from: 0, to: 0, total: 0, hasPrevious: false, hasNext: false }],
    [-4, 0, 5, { page: 1, pageCount: 5, from: 1, to: 1, total: 5, hasPrevious: false, hasNext: true }],
    [
      Number.NaN,
      Number.NaN,
      Number.NaN,
      { page: 1, pageCount: 1, from: 0, to: 0, total: 0, hasPrevious: false, hasNext: false },
    ],
    [2.7, 10.5, -3, { page: 1, pageCount: 1, from: 0, to: 0, total: 0, hasPrevious: false, hasNext: false }],
    [2, 50, 1e12, { page: 2, pageCount: 2e10, from: 51, to: 100, total: 1e12, hasPrevious: true, hasNext: true }],
  ])("page %p size %p total %p", (page, size, total, expected) => {
    expect(pageInfo(page, size, total)).toEqual(expected)
  })

  test("infinite inputs fall back to safe bounds", () => {
    expect(pageInfo(Infinity, 10, 30).page).toBe(1)
    expect(pageInfo(1, 10, Infinity).total).toBe(0)
  })
})

describe("selection", () => {
  const page = ["a", "b", "c"]
  test.each([
    [[], false],
    [["x"], false],
    [["a"], "indeterminate"],
    [["a", "b", "c"], true],
    [["c", "x", "b", "a"], true],
  ] as const)("%p on the page gives %p", (selected, expected) => {
    expect(selectionOf(page, selected)).toBe(expected)
  })

  test("an empty page is never selected", () => {
    expect(selectionOf([], ["a"])).toBe(false)
  })

  test("toggleAll selects the rest of the page, keeping other pages and order", () => {
    expect(toggleAll(page, ["x", "b"])).toEqual(["x", "b", "a", "c"])
    expect(toggleAll(page, [])).toEqual(["a", "b", "c"])
  })

  test("toggleAll clears only this page when it is fully selected", () => {
    expect(toggleAll(page, ["x", "a", "b", "c"])).toEqual(["x"])
  })

  test("selectAll never clears, even when everything is selected", () => {
    expect(selectAll(page, ["x", "b"])).toEqual(["x", "b", "a", "c"])
    expect(selectAll(page, ["a", "b", "c"])).toEqual(["a", "b", "c"])
  })

  test("toggleOne adds once and removes", () => {
    expect(toggleOne(["a"], "b", true)).toEqual(["a", "b"])
    expect(toggleOne(["a", "b"], "b", true)).toEqual(["a", "b"])
    expect(toggleOne(["a", "b"], "a", false)).toEqual(["b"])
    expect(toggleOne([], "a", false)).toEqual([])
  })
})

describe("formatCount", () => {
  test.each([
    [0, "0"],
    [1284, "1,284"],
    [1234567.89, "1,234,567"],
    [-42, "-42"],
    [Number.NaN, "0"],
    [Infinity, "0"],
  ])("%p", (value, expected) => {
    expect(formatCount(value)).toBe(expected)
  })

  test("uses the locale it is given", () => {
    expect(formatCount(1284, "de-DE")).toBe("1.284")
  })
})
