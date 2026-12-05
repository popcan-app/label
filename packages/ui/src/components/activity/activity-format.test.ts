import { describe, expect, test } from "bun:test"
import {
  capItems,
  capLeading,
  formatScheduleTime,
  isoTime,
  safeCount,
  stepPosition,
  summarizeActivity,
  totalActivity,
} from "./activity-format"
import { activityPanelLabels } from "./activity-panel"
import { scheduleRowLabels } from "./activity-row"

const summaryLabels = activityPanelLabels.summaryLabels
const scheduleLabels = { tomorrow: scheduleRowLabels.tomorrowLabel, overdue: scheduleRowLabels.overdueLabel }

describe("safeCount", () => {
  test.each([
    [3, 3],
    [2.9, 2],
    [0, 0],
    [-4, 0],
    [Number.NaN, 0],
    [Number.POSITIVE_INFINITY, 0],
    [1e300, Number.MAX_SAFE_INTEGER],
  ])("%p becomes %p", (input, expected) => {
    expect(safeCount(input)).toBe(expected)
  })
})

describe("summarizeActivity", () => {
  test.each([
    [{ live: 2, queued: 1, scheduled: 3 }, "2 live · 1 queued · 3 scheduled"],
    [{ live: 0, queued: 1, scheduled: 0 }, "1 queued"],
    [{ live: 0, queued: 0, scheduled: 0 }, ""],
    [{ live: Number.NaN, queued: -1, scheduled: 2.5 }, "2 scheduled"],
  ])("%p", (counts, expected) => {
    expect(summarizeActivity(counts, summaryLabels)).toBe(expected)
  })

  test("takes labels and a separator", () => {
    expect(
      summarizeActivity({ live: 1, queued: 2, scheduled: 0 }, { ...summaryLabels, live: "en cours", separator: ", " }),
    ).toBe("1 en cours, 2 queued")
  })

  test("total ignores hostile counts", () => {
    expect(totalActivity({ live: Number.NaN, queued: -5, scheduled: 1 })).toBe(1)
  })
})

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

describe("stepPosition", () => {
  test.each([
    [3, 7, { current: 3, total: 7 }],
    [3, undefined, { current: 3, total: null }],
    [9, 7, { current: 9, total: 9 }],
    [0, 0, { current: 0, total: null }],
    [Number.NaN, Number.NaN, { current: 0, total: null }],
    [-2, 5, { current: 0, total: 5 }],
  ])("%p of %p", (reached, total, expected) => {
    expect(stepPosition(reached, total)).toEqual(expected)
  })
})

describe("formatScheduleTime", () => {
  const now = Date.UTC(2026, 11, 4, 12, 30)
  test.each([
    [Date.UTC(2026, 11, 4, 18, 0), "18:00"],
    [Date.UTC(2026, 11, 5, 4, 0), "Tomorrow 04:00"],
    [Date.UTC(2026, 11, 8, 9, 5), "Tue 09:05"],
    [Date.UTC(2026, 11, 20, 23, 59), "Dec 20, 23:59"],
    [Date.UTC(2027, 0, 2, 0, 0), "Jan 2, 00:00"],
    [Date.UTC(2026, 11, 4, 12, 0), "Overdue"],
    [now, "12:30"],
  ])("%p in UTC", (at, expected) => {
    expect(formatScheduleTime(at, now, scheduleLabels)).toBe(expected)
  })

  test("follows the given time zone", () => {
    expect(formatScheduleTime(Date.UTC(2026, 11, 4, 23, 0), now, { ...scheduleLabels, timeZone: "Asia/Tokyo" })).toBe(
      "Tomorrow 08:00",
    )
    expect(
      formatScheduleTime(Date.UTC(2026, 11, 4, 18, 0), now, { ...scheduleLabels, timeZone: "America/New_York" }),
    ).toBe("13:00")
  })

  test("falls back to UTC for an unknown zone", () => {
    expect(
      formatScheduleTime(Date.UTC(2026, 11, 4, 18, 0), now, { ...scheduleLabels, timeZone: "Not/AZone<script>" }),
    ).toBe("18:00")
  })

  test("takes labels", () => {
    expect(formatScheduleTime(Date.UTC(2026, 11, 5, 4, 0), now, { ...scheduleLabels, tomorrow: "Demain" })).toBe(
      "Demain 04:00",
    )
    expect(formatScheduleTime(0, now, { ...scheduleLabels, overdue: "En retard" })).toBe("En retard")
  })

  test.each([
    [Number.NaN, now],
    [now, Number.NaN],
    [Number.POSITIVE_INFINITY, now],
    [9e15, now],
  ])("invalid %p, %p gives a dash", (at, base) => {
    expect(formatScheduleTime(at, base, scheduleLabels)).toBe("—")
  })
})

describe("isoTime", () => {
  test.each([
    [Date.UTC(2026, 11, 4, 18, 0), "2026-12-04T18:00:00.000Z"],
    [undefined, undefined],
    [Number.NaN, undefined],
    [9e15, undefined],
  ])("%p", (at, expected) => {
    expect(isoTime(at)).toBe(expected)
  })
})
