import { describe, expect, test } from "bun:test"
import { sparklinePath } from "./sparkline"
import { backupDays, clampDays, dayIndexOf, stripSummary, type BackupAttempt } from "./strip"

describe("backupDays", () => {
  const today = 20_000

  test("returns oldest first with today last", () => {
    const cells = backupDays([], today)
    expect(cells).toHaveLength(30)
    expect(cells[0]?.day).toBe(today - 29)
    expect(cells[0]?.daysAgo).toBe(29)
    expect(cells.at(-1)?.day).toBe(today)
    expect(cells.at(-1)?.daysAgo).toBe(0)
    expect(cells.every((cell) => cell.state === "missing")).toBe(true)
  })

  test.each([
    [[{ day: today, status: "ok" }], "ok"],
    [[{ day: today, status: "failed" }], "failed"],
    [
      [
        { day: today, status: "failed" },
        { day: today, status: "ok" },
      ],
      "ok",
    ],
    [
      [
        { day: today, status: "ok" },
        { day: today, status: "running" },
      ],
      "running",
    ],
    [[{ day: today + 0.9, status: "ok" }], "ok"],
  ] as [BackupAttempt[], string][])("today's state for %j is %s", (attempts, state) => {
    expect(backupDays(attempts, today).at(-1)?.state).toBe(state as never)
  })

  test("counts attempts per day and ignores out of range and broken input", () => {
    const attempts: BackupAttempt[] = [
      { day: today - 3, status: "ok" },
      { day: today - 3, status: "failed" },
      { day: today - 3, status: "failed" },
      { day: today + 1, status: "ok" },
      { day: today - 30, status: "ok" },
      { day: Number.NaN, status: "ok" },
      { day: Number.POSITIVE_INFINITY, status: "failed" },
      { day: today - 1, status: "bogus" as never },
    ]
    const cells = backupDays(attempts, today)
    const cell = cells.find((c) => c.daysAgo === 3)
    expect(cell).toMatchObject({ ok: 1, failed: 2, running: 0, state: "ok" })
    expect(stripSummary(cells)).toEqual({ ok: 1, failed: 0, running: 0, missing: 29 })
  })

  test("is deterministic regardless of input order", () => {
    const attempts: BackupAttempt[] = [
      { day: today - 2, status: "failed" },
      { day: today - 2, status: "ok" },
      { day: today, status: "running" },
    ]
    expect(backupDays(attempts, today)).toEqual(backupDays(attempts.toReversed(), today))
  })

  test("clamps the number of days and rejects a broken today", () => {
    expect(clampDays(0)).toBe(1)
    expect(clampDays(-5)).toBe(1)
    expect(clampDays(1e9)).toBe(90)
    expect(clampDays(Number.NaN)).toBe(30)
    expect(clampDays(7.8)).toBe(7)
    expect(backupDays([], today, 1e9)).toHaveLength(90)
    expect(backupDays([], Number.NaN)).toEqual([])
  })

  test("handles a huge list in one pass", () => {
    const attempts = Array.from({ length: 100_000 }, (_, i): BackupAttempt => ({ day: today - (i % 40), status: "ok" }))
    const cells = backupDays(attempts, today)
    expect(cells.every((cell) => cell.state === "ok")).toBe(true)
    expect(cells[0]?.ok).toBe(2500)
  })
})

describe("dayIndexOf", () => {
  test.each([
    [0, 0, 0],
    [86_399_999, 0, 0],
    [86_400_000, 0, 1],
    [-1, 0, -1],
    [Date.UTC(2026, 11, 4, 23, 30), 60, Math.floor(Date.UTC(2026, 11, 5) / 86_400_000)],
    [Date.UTC(2026, 11, 4, 0, 30), -60, Math.floor(Date.UTC(2026, 11, 3) / 86_400_000)],
    [0, Number.NaN, 0],
  ])("dayIndexOf(%p, %p) = %p", (ms, offset, expected) => {
    expect(dayIndexOf(ms, offset)).toBe(expected)
  })

  test("broken time gives NaN", () => {
    expect(dayIndexOf(Number.NaN)).toBeNaN()
  })
})

describe("sparklinePath", () => {
  test("rising values go up from bottom to top", () => {
    const geometry = sparklinePath([0, 5, 10], { width: 100, height: 20, inset: 2 })
    expect(geometry?.line).toBe("M0.0 18.0 L50.0 10.0 L100.0 2.0")
    expect(geometry?.area).toBe("M0.0 20.0 L0.0 18.0 L50.0 10.0 L100.0 2.0 L100.0 20.0 Z")
    expect(geometry?.last).toEqual({ x: 100, y: 2 })
    expect(geometry?.flat).toBe(false)
  })

  test("flat values sit in the middle", () => {
    const geometry = sparklinePath([4, 4, 4], { width: 10, height: 20 })
    expect(geometry?.line).toBe("M0.0 10.0 L5.0 10.0 L10.0 10.0")
    expect(geometry?.flat).toBe(true)
  })

  test.each([[[]], [[1]], [[Number.NaN, Number.NaN]], [[Number.NaN, 3, Number.POSITIVE_INFINITY]]])(
    "returns null for %j",
    (values) => {
      expect(sparklinePath(values)).toBeNull()
    },
  )

  test("broken values split the line", () => {
    const geometry = sparklinePath([1, 2, Number.NaN, 3, 4], { width: 40, height: 10, inset: 0 })
    expect(geometry?.line.match(/M/g)).toHaveLength(2)
    expect(geometry?.area.match(/Z/g)).toHaveLength(2)
    expect(geometry?.line).not.toContain("NaN")
  })

  test("a lone point between gaps adds no area", () => {
    const geometry = sparklinePath([1, Number.NaN, 2, Number.NaN, 3, 4], { width: 50, height: 10 })
    expect(geometry?.area.match(/Z/g)).toHaveLength(1)
  })

  test("extreme magnitudes stay finite", () => {
    const geometry = sparklinePath([-Number.MAX_VALUE, Number.MAX_VALUE, 0], { width: 10, height: 10, inset: 0 })
    expect(geometry?.line).toBe("M0.0 10.0 L5.0 0.0 L10.0 5.0")
  })

  test("caps the number of points and rejects broken sizes", () => {
    const values = Array.from({ length: 10_000 }, (_, i) => i)
    const geometry = sparklinePath(values, { maxPoints: 50, width: Number.NaN, height: -3 })
    expect(geometry?.line.split(" L")).toHaveLength(50)
    expect(geometry?.last).toEqual({ x: 120, y: 3 })
  })
})
