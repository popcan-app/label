import { describe, expect, test } from "bun:test"
import { bestScore, filterCommands, maxQueryLength, score, type CommandGroup } from "./match"
import { clampSize, resizeBy } from "./resize"

describe("resizeBy", () => {
  test.each([
    ["start", false, 30, 270],
    ["start", true, 30, 210],
    ["end", false, 30, 210],
    ["end", true, 30, 270],
  ] as const)("%s panel, rtl %p, drag %p", (edge, rtl, delta, expected) => {
    expect(resizeBy(240, delta, edge, rtl, 100, 400)).toBe(expected)
  })

  test("clamps and rounds, survives garbage", () => {
    expect(resizeBy(240, 10_000, "start", false, 100, 400)).toBe(400)
    expect(resizeBy(240, -10_000, "start", false, 100, 400)).toBe(100)
    expect(clampSize(Number.NaN, 100, 400)).toBe(100)
    expect(clampSize(Number.POSITIVE_INFINITY, 100, 400)).toBe(100)
    expect(clampSize(250.6, 100, 400)).toBe(251)
  })
})

describe("score", () => {
  test("empty query matches everything equally", () => {
    expect(score("", "Upload files")).toBe(0)
    expect(score("   ", "Upload files")).toBe(0)
  })

  test("prefix beats inner substring beats subsequence", () => {
    const prefix = score("up", "Upload files")
    const inner = score("load", "Upload files")
    const subsequence = score("ufs", "Upload files")
    expect(prefix).toBeGreaterThan(inner)
    expect(inner).toBeGreaterThan(subsequence)
    expect(subsequence).toBeGreaterThan(0)
  })

  test("word starts count", () => {
    expect(score("nf", "New folder")).toBeGreaterThan(score("nf", "Lanterns of"))
  })

  test("no match is negative and case does not matter", () => {
    expect(score("zzz", "Upload files")).toBe(-1)
    expect(score("UPLOAD", "upload files")).toBeGreaterThan(0)
  })

  test("hostile queries stay bounded", () => {
    const giant = "a".repeat(1_000_000)
    expect(score(giant, "a".repeat(maxQueryLength))).toBeGreaterThan(0)
    expect(score("(.*)+$[", "(.*)+$[ literal")).toBeGreaterThan(0)
    expect(score("‮\u0000", "plain")).toBe(-1)
  })

  test("keywords match at a discount", () => {
    expect(bestScore("theme", { id: "t", label: "Switch look", keywords: ["theme"] })).toBeGreaterThan(0)
    expect(bestScore("switch", { id: "t", label: "Switch look", keywords: ["switching"] })).toBe(
      score("switch", "Switch look"),
    )
  })
})

describe("filterCommands", () => {
  const groups: CommandGroup[] = [
    {
      id: "go",
      label: "Go",
      items: [
        { id: "a", label: "Alpha" },
        { id: "b", label: "Beta" },
        { id: "c", label: "Gamma" },
      ],
    },
    {
      id: "do",
      label: "Do",
      items: [
        { id: "d", label: "Delete alpha" },
        { id: "e", label: "Edit" },
      ],
    },
  ]

  test("keeps group order, drops empty groups, ranks inside a group", () => {
    const result = filterCommands(groups, "alpha", 50)
    expect(result.map((g) => g.id)).toEqual(["go", "do"])
    expect(result.flatMap((g) => g.items.map((i) => i.id))).toEqual(["a", "d"])
  })

  test("ties keep their original order, so equal input gives equal output", () => {
    const first = filterCommands(groups, "", 50)
    expect(first.flatMap((g) => g.items.map((i) => i.id))).toEqual(["a", "b", "c", "d", "e"])
    expect(filterCommands(groups, "a", 50)).toEqual(filterCommands(groups, "a", 50))
  })

  test("the limit caps the total across groups", () => {
    expect(filterCommands(groups, "", 3).flatMap((g) => g.items)).toHaveLength(3)
    expect(filterCommands(groups, "", 0)).toEqual([])
    expect(filterCommands(groups, "", -5)).toEqual([])
  })

  test("does not mutate the input", () => {
    const copy = structuredClone(groups)
    filterCommands(groups, "e", 50)
    expect(groups).toEqual(copy)
  })
})
