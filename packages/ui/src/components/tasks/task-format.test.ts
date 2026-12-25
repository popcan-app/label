import { describe, expect, test } from "bun:test"
import {
  countTaskStatuses,
  formatRunClock,
  formatRunDuration,
  formatRunIn,
  formatRunTime,
  keepLast,
  runIsoTime,
  safeOffset,
  summarizeTaskStatuses,
} from "./task-format"
import { runStripLabels } from "./run-strip"

const when = {
  today: "Today",
  tomorrow: "Tomorrow",
  yesterday: "Yesterday",
  weekdays: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
}

const now = Date.UTC(2026, 11, 4, 12, 30)
const hour = 3_600_000

describe("formatRunClock", () => {
  test.each([
    [now, 0, "12:30"],
    [now, 120, "14:30"],
    [now, -780, "23:30"],
    [now, 330, "18:00"],
    [Number.NaN, 0, "—"],
    [Number.POSITIVE_INFINITY, 0, "—"],
    [now, Number.NaN, "12:30"],
  ])("%p at %p", (at, offset, expected) => {
    expect(formatRunClock(at, offset)).toBe(expected)
  })
})

describe("formatRunTime", () => {
  test.each([
    [now + hour, 0, "Today 13:30"],
    [now + 20 * hour, 0, "Tomorrow 08:30"],
    [now - 14 * hour, 0, "Yesterday 22:30"],
    [now + 3 * 24 * hour, 0, "Mon 7 Dec 12:30"],
    [now + 12 * hour, 0, "Tomorrow 00:30"],
    [now + 10 * hour, 120, "Tomorrow 00:30"],
    [Number.NaN, 0, "—"],
  ])("%p offset %p", (at, offset, expected) => {
    expect(formatRunTime(at, now, offset, when)).toBe(expected)
  })

  test("takes labels", () => {
    expect(formatRunTime(now, now, 0, { ...when, today: "Heute" })).toBe("Heute 12:30")
    expect(formatRunTime(now, Number.NaN, 0, when)).toBe("12:30")
  })
})

describe("formatRunDuration", () => {
  test.each([
    [0, "0s"],
    [999, "0s"],
    [59_000, "59s"],
    [160_000, "2m 40s"],
    [3_900_000, "1h 05m"],
    [90_000_000, "1d 01h"],
    [-1, "—"],
    [Number.NaN, "—"],
    [Number.POSITIVE_INFINITY, "—"],
    [1e300, "—"],
  ])("%p", (ms, expected) => {
    expect(formatRunDuration(ms)).toBe(expected)
  })
})

describe("formatRunIn", () => {
  test.each([
    [6_000_000, "in 1 h 40 min"],
    [60_000, "in 1 min"],
    [1, "in 1 min"],
    [2 * hour, "in 2 h"],
    [50 * hour, "in 2 d"],
    [-5, ""],
    [Number.NaN, ""],
  ])("%p", (ms, expected) => {
    expect(formatRunIn(ms)).toBe(expected)
  })
})

describe("helpers", () => {
  test("runIsoTime", () => {
    expect(runIsoTime(now)).toBe("2026-12-04T12:30:00.000Z")
    expect(runIsoTime(Number.NaN)).toBeUndefined()
    expect(runIsoTime(9e15)).toBeUndefined()
  })

  test("safeOffset clamps", () => {
    expect(safeOffset(undefined)).toBe(0)
    expect(safeOffset(10_000)).toBe(840)
    expect(safeOffset(-10_000)).toBe(-840)
    expect(safeOffset(90.7)).toBe(90)
  })

  test("summaries count statuses in a fixed order", () => {
    expect(summarizeTaskStatuses(["done", "failed", "done", "running"], runStripLabels.statusLabels)).toBe(
      "1 running, 2 succeeded, 1 failed",
    )
    expect(summarizeTaskStatuses([], runStripLabels.statusLabels)).toBe("")
    expect(countTaskStatuses(["queued", "nope" as never]).queued).toBe(1)
  })

  test("keepLast keeps the newest", () => {
    expect(keepLast([1, 2, 3, 4], 2, 10)).toEqual({ shown: [3, 4], hidden: 2 })
    expect(keepLast([1, 2], Number.NaN, 1)).toEqual({ shown: [2], hidden: 1 })
    expect(keepLast([], 5, 5)).toEqual({ shown: [], hidden: 0 })
  })
})
