import { describe, expect, test } from "bun:test"
import {
  convertSchedule,
  formatTimeInput,
  isExactCron,
  MAX_CRON_LENGTH,
  nextRuns,
  parseTimeInput,
  splitCron,
  toCron,
  validateCron,
  validateSchedule,
  type IntervalUnit,
  type Schedule,
} from "./schedule"

const now = Date.UTC(2026, 11, 4, 12, 30)
const iso = (values: number[]) => values.map((value) => new Date(value).toISOString())

describe("validateCron", () => {
  const valid: [string, Record<string, number[]>][] = [
    ["* * * * *", { minute: Array.from({ length: 60 }, (_, i) => i) }],
    ["0 9 * * 1-5", { minute: [0], hour: [9], dayOfWeek: [1, 2, 3, 4, 5] }],
    [
      "*/15 8-20/4 1,15 */6 7",
      { minute: [0, 15, 30, 45], hour: [8, 12, 16, 20], dayOfMonth: [1, 15], month: [1, 7], dayOfWeek: [0] },
    ],
    ["5/20 0 * * 0,7", { minute: [5, 25, 45], dayOfWeek: [0] }],
    ["  30\t6   * * *  ", { minute: [30], hour: [6] }],
  ]
  test.each(valid)("accepts %p", (expression, expected) => {
    const result = validateCron(expression)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    for (const [key, values] of Object.entries(expected)) {
      expect(result.spec[key as keyof typeof result.spec]).toEqual(values)
    }
  })

  const invalid: [string, string, string][] = [
    ["", "expression", "empty"],
    ["   ", "expression", "empty"],
    ["* * * *", "expression", "fieldCount"],
    ["* * * * * *", "expression", "fieldCount"],
    ["60 * * * *", "minute", "range"],
    ["* 24 * * *", "hour", "range"],
    ["* * 0 * *", "dayOfMonth", "range"],
    ["* * * 13 *", "month", "range"],
    ["* * * * 8", "dayOfWeek", "range"],
    ["5-1 * * * *", "minute", "range"],
    ["*/0 * * * *", "minute", "step"],
    ["*/61 * * * *", "minute", "step"],
    ["MON * * * *", "minute", "syntax"],
    ["* * * JAN *", "month", "syntax"],
    ["-1 * * * *", "minute", "syntax"],
    ["1-2-3 * * * *", "minute", "syntax"],
    ["*/2/2 * * * *", "minute", "syntax"],
    ["1,,2 * * * *", "minute", "syntax"],
    ["L * * * *", "minute", "syntax"],
    ["0x1 * * * *", "minute", "syntax"],
    ["1e1 * * * *", "minute", "syntax"],
    ["001 * * * *", "minute", "syntax"],
    ["<script> * * * *", "minute", "syntax"],
    ["‮1 * * * *", "expression", "syntax"],
    ["1 * * * *\u0000", "expression", "syntax"],
    ["1 * * *\n*", "expression", "syntax"],
    [Array.from({ length: 25 }, (_, i) => i).join(",") + " * * * *", "minute", "tooMany"],
    ["* ".repeat(MAX_CRON_LENGTH), "expression", "tooLong"],
  ]
  test.each(invalid)("rejects %p", (expression, field, code) => {
    const result = validateCron(expression)
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors).toContainEqual({ field: field as never, code: code as never })
  })

  test("reports every bad field", () => {
    const result = validateCron("99 99 * * *")
    expect(result.ok).toBe(false)
    if (result.ok) return
    expect(result.errors.map((error) => error.field)).toEqual(["minute", "hour"])
  })

  test("splits on spaces and tabs only", () => {
    expect(splitCron(" a\tb  c ")).toEqual(["a", "b", "c"])
    expect(splitCron("")).toEqual([])
  })
})

describe("validateSchedule", () => {
  const cases: [Schedule, string[]][] = [
    [{ kind: "interval", every: 15, unit: "minutes" }, []],
    [{ kind: "interval", every: 0, unit: "minutes" }, ["every"]],
    [{ kind: "interval", every: 1.5, unit: "hours" }, ["every"]],
    [{ kind: "interval", every: 25, unit: "hours" }, ["every"]],
    [{ kind: "interval", every: Number.NaN, unit: "hours" }, ["every"]],
    [{ kind: "daily", at: 480 }, []],
    [{ kind: "daily", at: 1440 }, ["at"]],
    [{ kind: "daily", at: -1 }, ["at"]],
    [{ kind: "daily", at: Number.NaN }, ["at"]],
    [{ kind: "weekly", days: [1], at: 0 }, []],
    [{ kind: "weekly", days: [], at: 0 }, ["days"]],
    [{ kind: "weekly", days: [7, -1, 2.5], at: Number.POSITIVE_INFINITY }, ["at", "days"]],
    [{ kind: "cron", expression: "0 9 * * *" }, []],
    [{ kind: "cron", expression: "nope" }, ["expression"]],
    [{ kind: "interval", every: 2, unit: "hours", window: { from: 480, to: 1200, days: [1, 2] } }, []],
    [{ kind: "interval", every: 2, unit: "hours", window: { from: 1200, to: 480, days: [1] } }, ["window"]],
    [{ kind: "interval", every: 2, unit: "hours", window: { from: 480, to: 480, days: [] } }, ["window", "windowDays"]],
    [
      { kind: "interval", every: 0, unit: "hours", window: { from: Number.NaN, to: 1440, days: [9] } },
      ["every", "window", "windowDays"],
    ],
    [{ kind: "event", event: "apk-installed" }, []],
    [{ kind: "event", event: "" }, ["event"]],
    [{ kind: "event", event: "x".repeat(65) }, ["event"]],
    [{ kind: "event", event: "apk\u202einstalled" }, ["event"]],
  ]
  test.each(cases)("%p", (schedule, fields) => {
    expect(validateSchedule(schedule).map((error) => error.field)).toEqual(fields as never)
  })
})

describe("validateSchedule with a list of events", () => {
  test("rejects an event that is not on the list", () => {
    expect(validateSchedule({ kind: "event", event: "apk-installed" }, ["apk-installed"])).toEqual([])
    expect(validateSchedule({ kind: "event", event: "boot" }, ["apk-installed"])).toEqual([
      { field: "event", code: "event" },
    ])
    expect(validateSchedule({ kind: "event", event: "boot" }, [])).toHaveLength(1)
  })
})

describe("nextRuns", () => {
  test("an interval window runs between its times on its days", () => {
    const schedule: Schedule = {
      kind: "interval",
      every: 4,
      unit: "hours",
      window: { from: 480, to: 1200, days: [5, 1] },
    }
    expect(iso(nextRuns(schedule, now, 0, 5))).toEqual([
      "2026-12-04T16:00:00.000Z",
      "2026-12-04T20:00:00.000Z",
      "2026-12-07T08:00:00.000Z",
      "2026-12-07T12:00:00.000Z",
      "2026-12-07T16:00:00.000Z",
    ])
  })

  test("a window that fits no step still runs at its start", () => {
    const schedule: Schedule = {
      kind: "interval",
      every: 90,
      unit: "minutes",
      window: { from: 600, to: 650, days: [6] },
    }
    expect(iso(nextRuns(schedule, now, 0, 2))).toEqual(["2026-12-05T10:00:00.000Z", "2026-12-12T10:00:00.000Z"])
  })

  test("events have no planned runs", () => {
    expect(nextRuns({ kind: "event", event: "apk-installed" }, now, 0, 5)).toEqual([])
  })

  test("daily in UTC, after now", () => {
    expect(iso(nextRuns({ kind: "daily", at: 8 * 60 }, now, 0, 2))).toEqual([
      "2026-12-05T08:00:00.000Z",
      "2026-12-06T08:00:00.000Z",
    ])
    expect(iso(nextRuns({ kind: "daily", at: 13 * 60 }, now, 0, 1))).toEqual(["2026-12-04T13:00:00.000Z"])
  })

  test("a run exactly at now is not next", () => {
    expect(iso(nextRuns({ kind: "daily", at: 12 * 60 + 30 }, now, 0, 1))).toEqual(["2026-12-05T12:30:00.000Z"])
  })

  test("applies the time zone offset", () => {
    expect(iso(nextRuns({ kind: "daily", at: 8 * 60 }, now, 120, 1))).toEqual(["2026-12-05T06:00:00.000Z"])
    expect(iso(nextRuns({ kind: "daily", at: 8 * 60 }, now, -300, 1))).toEqual(["2026-12-04T13:00:00.000Z"])
    expect(iso(nextRuns({ kind: "daily", at: 23 * 60 }, Date.UTC(2026, 11, 4, 22, 30), -60, 1))).toEqual([
      "2026-12-05T00:00:00.000Z",
    ])
  })

  test("interval anchors to local midnight", () => {
    expect(iso(nextRuns({ kind: "interval", every: 2, unit: "hours" }, now, 0, 3))).toEqual([
      "2026-12-04T14:00:00.000Z",
      "2026-12-04T16:00:00.000Z",
      "2026-12-04T18:00:00.000Z",
    ])
    expect(
      iso(nextRuns({ kind: "interval", every: 45, unit: "minutes" }, Date.UTC(2026, 11, 4, 23, 50), 0, 2)),
    ).toEqual(["2026-12-05T00:00:00.000Z", "2026-12-05T00:45:00.000Z"])
  })

  test("weekly picks the listed days", () => {
    expect(iso(nextRuns({ kind: "weekly", days: [1, 3], at: 9 * 60 }, now, 0, 3))).toEqual([
      "2026-12-07T09:00:00.000Z",
      "2026-12-09T09:00:00.000Z",
      "2026-12-14T09:00:00.000Z",
    ])
  })

  test("cron ORs day of month and day of week when both are set", () => {
    expect(iso(nextRuns({ kind: "cron", expression: "0 0 13 * 5" }, now, 0, 3))).toEqual([
      "2026-12-11T00:00:00.000Z",
      "2026-12-13T00:00:00.000Z",
      "2026-12-18T00:00:00.000Z",
    ])
  })

  test("cron finds leap days and gives up on impossible dates", () => {
    expect(iso(nextRuns({ kind: "cron", expression: "0 0 29 2 *" }, now, 0, 1))).toEqual(["2028-02-29T00:00:00.000Z"])
    expect(nextRuns({ kind: "cron", expression: "0 0 31 2 *" }, now, 0, 5)).toEqual([])
  })

  test("is capped at five and handles bad input", () => {
    expect(nextRuns({ kind: "cron", expression: "* * * * *" }, now, 0, 50)).toHaveLength(5)
    expect(nextRuns({ kind: "daily", at: 60 }, now, 0, 0)).toEqual([])
    expect(nextRuns({ kind: "daily", at: 60 }, now, 0, -3)).toEqual([])
    expect(nextRuns({ kind: "daily", at: 60 }, now, 0, Number.NaN)).toEqual([])
    expect(nextRuns({ kind: "daily", at: 60 }, Number.NaN, 0, 5)).toEqual([])
    expect(nextRuns({ kind: "daily", at: 60 }, 1e20, 0, 5)).toEqual([])
    expect(nextRuns({ kind: "daily", at: Number.NaN }, now, 0, 5)).toEqual([])
    expect(nextRuns({ kind: "daily", at: 60 }, now, Number.NaN, 1)).toHaveLength(1)
    expect(nextRuns({ kind: "daily", at: 60 }, now, 1e9, 1)).toHaveLength(1)
  })

  test("is deterministic", () => {
    const schedule: Schedule = { kind: "cron", expression: "*/7 3-5 * * 1,3,5" }
    expect(nextRuns(schedule, now, 90)).toEqual(nextRuns(schedule, now, 90))
  })
})

describe("time input", () => {
  test.each([
    ["08:00", 480],
    ["23:59", 1439],
    ["00:00", 0],
    ["08:00:30", 480],
    ["24:00", Number.NaN],
    ["8:5", Number.NaN],
    ["", Number.NaN],
    ["ab:cd", Number.NaN],
    ["12:60", Number.NaN],
    ["9:30", 570],
    ["09:305", Number.NaN],
    ["09:30x", Number.NaN],
    ["09:30:6", Number.NaN],
    ["09:30:60", Number.NaN],
    ["09:30:00:", Number.NaN],
    ["0930", Number.NaN],
  ])("parses %p", (input, expected) => {
    expect(parseTimeInput(input)).toBe(expected)
  })

  test("formats", () => {
    expect(formatTimeInput(485)).toBe("08:05")
    expect(formatTimeInput(Number.NaN)).toBe("")
    expect(formatTimeInput(1440)).toBe("")
  })
})

describe("convertSchedule and toCron", () => {
  test("keeps the time across daily and weekly", () => {
    expect(convertSchedule({ kind: "daily", at: 600 }, "weekly")).toEqual({ kind: "weekly", days: [1], at: 600 })
    expect(convertSchedule({ kind: "weekly", days: [2], at: 75 }, "daily")).toEqual({ kind: "daily", at: 75 })
  })

  test("turns schedules into equivalent cron", () => {
    expect(toCron({ kind: "daily", at: 8 * 60 + 5 })).toBe("5 8 * * *")
    expect(toCron({ kind: "weekly", days: [5, 1, 1], at: 0 })).toBe("0 0 * * 1,5")
    expect(toCron({ kind: "interval", every: 15, unit: "minutes" })).toBe("*/15 * * * *")
    expect(toCron({ kind: "interval", every: 3, unit: "hours" })).toBe("0 */3 * * *")
    expect(convertSchedule({ kind: "daily", at: 30 }, "cron")).toEqual({ kind: "cron", expression: "30 0 * * *" })
  })

  test("converts to and from events", () => {
    expect(convertSchedule({ kind: "daily", at: 30 }, "event", "boot")).toEqual({ kind: "event", event: "boot" })
    expect(convertSchedule({ kind: "daily", at: 30 }, "event")).toEqual({ kind: "event", event: "" })
    expect(convertSchedule({ kind: "event", event: "boot" }, "daily")).toEqual({ kind: "daily", at: 540 })
  })

  test("turns interval windows into cron", () => {
    const days = [1, 2, 3, 4, 5]
    expect(toCron({ kind: "interval", every: 2, unit: "hours", window: { from: 480, to: 1200, days } })).toBe(
      "0 8-20/2 * * 1,2,3,4,5",
    )
    expect(
      toCron({
        kind: "interval",
        every: 15,
        unit: "minutes",
        window: { from: 495, to: 1020, days: [0, 1, 2, 3, 4, 5, 6] },
      }),
    ).toBe("*/15 9-16 * * *")
    expect(toCron({ kind: "interval", every: 2, unit: "hours", window: { from: 900, to: 60, days } })).toBe(
      "0 */2 * * *",
    )
  })

  test("cron output always validates", () => {
    const schedules: Schedule[] = [
      { kind: "interval", every: 90, unit: "minutes" },
      { kind: "interval", every: 24, unit: "hours" },
      { kind: "interval", every: 0, unit: "hours" },
      { kind: "daily", at: Number.NaN },
      { kind: "weekly", days: [], at: 10 },
      { kind: "event", event: "boot" },
      { kind: "interval", every: 90, unit: "minutes", window: { from: 75, to: 1439, days: [3] } },
      { kind: "interval", every: 24, unit: "hours", window: { from: 0, to: 1439, days: [3] } },
      { kind: "interval", every: 59, unit: "minutes", window: { from: 59, to: 1439, days: [0, 6] } },
    ]
    for (const schedule of schedules) expect(validateCron(toCron(schedule)).ok).toBe(true)
  })

  test("an interval that cron cannot express exactly never runs outside its plan", () => {
    const window = { from: 8 * 60 + 30, to: 20 * 60, days: [1, 2, 3, 4, 5] }
    expect(toCron({ kind: "interval", every: 15, unit: "minutes", window })).toBe("*/15 9-19 * * 1,2,3,4,5")
    expect(isExactCron({ kind: "interval", every: 15, unit: "minutes", window })).toBe(false)
    expect(toCron({ kind: "interval", every: 2, unit: "hours", window })).toBe("30 8-18/2 * * 1,2,3,4,5")
    expect(isExactCron({ kind: "interval", every: 2, unit: "hours", window })).toBe(true)
    expect(isExactCron({ kind: "interval", every: 25, unit: "minutes" })).toBe(false)
    expect(isExactCron({ kind: "event", event: "boot" })).toBe(false)
    expect(isExactCron({ kind: "daily", at: 30 })).toBe(true)
  })

  test("cron from an interval matches its runs when exact and is a subset otherwise", () => {
    const horizon = 8 * 24 * 60
    const runsOf = (schedule: Schedule) => {
      const runs: number[] = []
      let from = now
      while (runs.length < horizon) {
        const next = nextRuns(schedule, from)
        if (next.length === 0) break
        runs.push(...next)
        from = next.at(-1) ?? from
        if (from - now > 8 * 24 * 60 * 60_000) break
      }
      return runs.filter((at) => at - now <= 8 * 24 * 60 * 60_000)
    }
    const windows = [
      undefined,
      { from: 0, to: 1439, days: [0, 1, 2, 3, 4, 5, 6] },
      { from: 510, to: 1200, days: [1, 3] },
    ]
    const intervals: [number, IntervalUnit][] = []
    for (let every = 1; every <= 90; every += 1) intervals.push([every, "minutes"])
    for (let every = 1; every <= 24; every += 1) intervals.push([every, "hours"])
    for (const window of windows) {
      for (const [every, unit] of intervals) {
        const schedule: Schedule = window
          ? { kind: "interval", every, unit, window }
          : { kind: "interval", every, unit }
        const expression = toCron(schedule)
        expect(validateCron(expression).ok).toBe(true)
        const planned = runsOf(schedule)
        const fromCron = runsOf({ kind: "cron", expression })
        if (isExactCron(schedule)) expect(fromCron).toEqual(planned)
        else {
          const set = new Set(planned)
          expect(fromCron.every((at) => set.has(at))).toBe(true)
          expect(fromCron.length).toBeGreaterThan(0)
        }
      }
    }
  })
})
