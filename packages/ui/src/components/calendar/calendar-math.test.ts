import { describe, expect, test } from "bun:test"
import {
  addMonths,
  bucketByDay,
  civilFromDays,
  compareEvents,
  DAY,
  dayOf,
  dayStart,
  daysFromCivil,
  daysInMonth,
  densityLevel,
  eventDayRange,
  eventProgress,
  eventStatusText,
  formatDayTitle,
  formatHourMinute,
  formatSpan,
  formatTimeOf,
  formatTimeRange,
  formatWeekRange,
  groupByStartDay,
  HOUR,
  hourWindow,
  isAllDayLike,
  layoutDay,
  MINUTE,
  monthWeeks,
  nowOffset,
  offsetAt,
  pageOf,
  pastEvents,
  startOfWeek,
  timeParts,
  weekDays,
  weekdayOf,
  type CalendarEventTiming,
  type ZoneOffset,
} from "./calendar-math"

const utc = Date.UTC
const dec4 = daysFromCivil(2026, 11, 4)

function at(zone: ZoneOffset, day: number, hour: number, minute = 0): number {
  return dayStart(day, zone) + hour * HOUR + minute * MINUTE
}

function ev(id: string, start: number, end: number, allDay?: boolean): CalendarEventTiming {
  return { id, start, end, allDay }
}

describe("civil dates", () => {
  test.each([
    [1970, 0, 1, 0],
    [2026, 11, 4, Math.floor(utc(2026, 11, 4) / DAY)],
    [2000, 1, 29, Math.floor(utc(2000, 1, 29) / DAY)],
    [1969, 11, 31, -1],
    [1600, 0, 1, Math.floor(utc(1600, 0, 1) / DAY)],
    [2400, 1, 29, Math.floor(utc(2400, 1, 29) / DAY)],
  ])("%i-%i-%i round-trips", (year, month, day, expected) => {
    expect(daysFromCivil(year, month, day)).toBe(expected)
    expect(civilFromDays(expected)).toEqual({ year, month, day })
  })

  test("months overflow into the next year and back", () => {
    expect(daysFromCivil(2026, 12, 1)).toBe(daysFromCivil(2027, 0, 1))
    expect(daysFromCivil(2026, -1, 1)).toBe(daysFromCivil(2025, 11, 1))
    expect(daysFromCivil(2026, 1, 30)).toBe(daysFromCivil(2026, 2, 2))
  })

  test.each([
    [2026, 1, 28],
    [2028, 1, 29],
    [1900, 1, 28],
    [2000, 1, 29],
    [2026, 11, 31],
    [2026, 3, 30],
  ])("days in %i-%i is %i", (year, month, days) => {
    expect(daysInMonth(year, month)).toBe(days)
  })

  test("weekdays", () => {
    expect(weekdayOf(0)).toBe(4)
    expect(weekdayOf(dec4)).toBe(5)
    expect(weekdayOf(-1)).toBe(3)
  })

  test("addMonths wraps years in both directions", () => {
    expect(addMonths(2026, 11, 1)).toEqual({ year: 2027, month: 0 })
    expect(addMonths(2026, 0, -1)).toEqual({ year: 2025, month: 11 })
    expect(addMonths(2026, 5, -30)).toEqual({ year: 2023, month: 11 })
    expect(addMonths(2026, 5, Number.NaN)).toEqual({ year: 2026, month: 5 })
  })
})

describe("zones", () => {
  test.each([
    [60, 60],
    [-330, -330],
    [Number.NaN, 0],
    [Number.POSITIVE_INFINITY, 0],
    [99_999, 18 * 60],
    [-99_999, -18 * 60],
    [90.7, 90],
  ])("offset %p is read as %p", (raw, expected) => {
    expect(offsetAt(raw, 0)).toBe(expected)
  })

  test("a throwing or hostile zone function falls back to UTC", () => {
    expect(
      offsetAt(() => {
        throw new Error("boom")
      }, 0),
    ).toBe(0)
    expect(offsetAt(() => Number.NaN, 0)).toBe(0)
  })

  test("day boundaries follow the offset, not the machine", () => {
    const instant = utc(2026, 11, 4, 23, 30)
    expect(dayOf(instant, 0)).toBe(dec4)
    expect(dayOf(instant, 60)).toBe(dec4 + 1)
    expect(dayOf(instant, -600)).toBe(dec4)
    expect(dayOf(utc(2026, 11, 4, 0, 30), -60)).toBe(dec4 - 1)
    expect(dayOf(Number.NaN, 0)).toBeNaN()
  })

  test("dayStart is local midnight for fixed offsets", () => {
    expect(dayStart(dec4, 0)).toBe(utc(2026, 11, 4))
    expect(dayStart(dec4, 60)).toBe(utc(2026, 11, 3, 23))
    expect(dayStart(dec4, -330)).toBe(utc(2026, 11, 4, 5, 30))
  })

  test("dayStart honours a zone function that changes offset", () => {
    const switchAt = utc(2026, 2, 29, 1)
    const zone = (ms: number) => (ms >= switchAt ? 120 : 60)
    const after = daysFromCivil(2026, 2, 30)
    expect(dayStart(after, zone)).toBe(utc(2026, 2, 29, 22))
    expect(timeParts(dayStart(after, zone), zone)?.minuteOfDay).toBe(0)
  })

  test("timeParts splits an instant into local parts", () => {
    expect(timeParts(utc(2026, 11, 4, 13, 20), 60)).toEqual({
      year: 2026,
      month: 11,
      day: 4,
      dayNumber: dec4,
      weekday: 5,
      hour: 14,
      minute: 20,
      minuteOfDay: 860,
    })
    expect(timeParts(Number.NaN, 0)).toBeNull()
    expect(timeParts(1e20, 0)).toBeNull()
  })
})

describe("weeks and months", () => {
  test("startOfWeek honours the week start", () => {
    expect(weekdayOf(startOfWeek(dec4, 1))).toBe(1)
    expect(startOfWeek(dec4, 1)).toBe(dec4 - 4)
    expect(startOfWeek(dec4, 0)).toBe(dec4 - 5)
    expect(startOfWeek(dec4, 5)).toBe(dec4)
    expect(startOfWeek(dec4, 6)).toBe(dec4 - 6)
    expect(startOfWeek(dec4, Number.NaN)).toBe(dec4 - 4)
    expect(startOfWeek(dec4, 8)).toBe(dec4 - 4)
  })

  test("weekDays returns consecutive days and caps the count", () => {
    expect(weekDays(dec4, 1)).toEqual([0, 1, 2, 3, 4, 5, 6].map((i) => dec4 - 4 + i))
    expect(weekDays(dec4, 1, 3)).toHaveLength(3)
    expect(weekDays(dec4, 1, 1000)).toHaveLength(14)
    expect(weekDays(dec4, 1, -5)).toHaveLength(1)
  })

  test("monthWeeks covers the month in fixed or flexible weeks", () => {
    const fixed = monthWeeks(2026, 11, 1)
    expect(fixed).toHaveLength(6)
    expect(weekdayOf(fixed[0]?.[0] ?? 0)).toBe(1)
    expect(fixed.flat()).toContain(daysFromCivil(2026, 11, 1))
    expect(fixed.flat()).toContain(daysFromCivil(2026, 11, 31))
    expect(monthWeeks(2027, 1, 1, false)).toHaveLength(4)
    expect(monthWeeks(2026, 7, 1, false)).toHaveLength(6)
  })

  test("titles use the given names and fall back to English", () => {
    expect(formatDayTitle(dec4)).toBe("Fri 4 December 2026")
    expect(formatDayTitle(dec4, { weekdays: ["Вс", "Пн", "Вт", "Ср", "Чт", "Пт", "Сб"], months: [] })).toBe(
      "Пт 4 December 2026",
    )
    expect(formatWeekRange(dec4 - 4, dec4 + 2)).toBe("30 Nov – 6 Dec 2026")
    expect(formatWeekRange(dec4, dec4 + 2)).toBe("4–6 Dec 2026")
    expect(formatWeekRange(daysFromCivil(2026, 11, 28), daysFromCivil(2027, 0, 3))).toBe("28 Dec 2026 – 3 Jan 2027")
  })
})

describe("formatting", () => {
  test.each([
    [0, 0, false, "00:00"],
    [9, 5, false, "09:05"],
    [23, 59, false, "23:59"],
    [0, 0, true, "12:00 AM"],
    [12, 30, true, "12:30 PM"],
    [15, 0, true, "3:00 PM"],
    [Number.NaN, Number.NaN, false, "00:00"],
    [25, -1, false, "01:59"],
  ])("%p:%p hour12=%p is %p", (hour, minute, hour12, expected) => {
    expect(formatHourMinute(hour, minute, { hour12 })).toBe(expected)
  })

  test("clock and range format in the zone", () => {
    expect(formatTimeOf(utc(2026, 11, 4, 13, 45), 60)).toBe("14:45")
    expect(formatTimeOf(Number.NaN, 60)).toBe("")
    expect(formatTimeRange(utc(2026, 11, 4, 8), utc(2026, 11, 4, 9, 30), 60)).toBe("09:00–10:30")
    expect(formatTimeRange(utc(2026, 11, 4, 22), utc(2026, 11, 5, 0, 30), 60)).toBe("23:00–01:30 +1")
    expect(formatTimeRange(utc(2026, 11, 4, 8), utc(2026, 11, 4, 8), 0)).toBe("08:00")
    expect(formatTimeRange(utc(2026, 11, 4, 8), utc(2026, 11, 4, 7), 0)).toBe("08:00")
    expect(formatTimeRange(Number.NaN, 0, 0)).toBe("")
  })

  test.each([
    [0, "0 min"],
    [-5, "0 min"],
    [Number.NaN, "0 min"],
    [30 * 1000, "1 min"],
    [25 * MINUTE, "25 min"],
    [90 * MINUTE, "1.5 h"],
    [60 * MINUTE, "1 h"],
    [3 * DAY, "3 d"],
  ])("span %p is %p", (ms, expected) => {
    expect(formatSpan(ms)).toBe(expected)
  })

  test("densityLevel is capped and ignores junk", () => {
    expect([0, 1, 2, 4, 9, -3, Number.NaN].map((count) => densityLevel(count))).toEqual([0, 1, 2, 4, 4, 0, 0])
    expect(densityLevel(9, 2)).toBe(2)
  })
})

describe("eventProgress", () => {
  const start = 10 * HOUR
  const end = 11 * HOUR
  test.each([
    ["past", end, 1],
    ["past", end + HOUR, 1],
    ["now", start, 0],
    ["now", start + 15 * MINUTE, 0.25],
    ["soon", start - 30 * MINUTE, 0.75],
    ["soon", start - 2 * HOUR, 0],
    ["later", start - 3 * HOUR, 0],
  ])("%s at %p", (phase, now, ratio) => {
    const progress = eventProgress(start, end, now)
    expect(progress.phase).toBe(phase as never)
    expect(progress.ratio).toBeCloseTo(ratio)
  })

  test("reports remaining and until times", () => {
    expect(eventProgress(start, end, start + 20 * MINUTE).remainingMs).toBe(40 * MINUTE)
    expect(eventProgress(start, end, start - 20 * MINUTE).untilMs).toBe(20 * MINUTE)
  })

  test("junk input never throws and never shows progress", () => {
    expect(eventProgress(Number.NaN, end, start).phase).toBe("later")
    expect(eventProgress(start, end, Number.NaN).phase).toBe("later")
    expect(eventProgress(start, start - HOUR, start).phase).toBe("past")
    expect(eventProgress(start, Number.NaN, start - MINUTE).phase).toBe("soon")
    expect(eventProgress(start, end, start - MINUTE, -1).phase).toBe("soon")
  })

  test("status text uses labels", () => {
    const zone = 0
    const event = ev("a", start, end)
    expect(eventStatusText(eventProgress(start, end, start + 15 * MINUTE), event, start, zone)).toBe(
      "Now · 45 min left",
    )
    expect(eventStatusText(eventProgress(start, end, start - 30 * MINUTE), event, start, zone)).toBe("In 30 min")
    expect(eventStatusText(eventProgress(start, end, end), event, end, zone)).toBe("Ended 11:00")
    expect(eventStatusText(eventProgress(start, end, start - 5 * HOUR), event, start - 5 * HOUR, zone)).toBe("10:00")
    expect(eventStatusText(eventProgress(start, end, start - 2 * DAY), event, start - 2 * DAY, zone)).toBe("Thu 10:00")
    expect(
      eventStatusText(eventProgress(start, end, end), event, end, zone, { labels: { past: (t) => `fin ${t}` } }),
    ).toBe("fin 11:00")
    expect(eventStatusText(eventProgress(Number.NaN, end, 0), ev("b", Number.NaN, end), 0, zone)).toBe("")
  })
})

describe("spans and buckets", () => {
  const zone = 60

  test("all-day events and long events count as all-day", () => {
    expect(isAllDayLike(ev("a", 0, HOUR, true))).toBe(true)
    expect(isAllDayLike(ev("b", 0, DAY))).toBe(true)
    expect(isAllDayLike(ev("c", 0, DAY - 1))).toBe(false)
  })

  test("an event ending at midnight stays on its day", () => {
    expect(eventDayRange(ev("a", at(zone, dec4, 22), at(zone, dec4 + 1, 0)), zone)).toEqual({ first: dec4, last: dec4 })
    expect(eventDayRange(ev("b", at(zone, dec4, 22), at(zone, dec4 + 1, 1)), zone)).toEqual({
      first: dec4,
      last: dec4 + 1,
    })
    expect(eventDayRange(ev("c", at(zone, dec4, 9), at(zone, dec4, 9)), zone)).toEqual({ first: dec4, last: dec4 })
    expect(eventDayRange(ev("d", Number.NaN, 0), zone)).toBeNull()
  })

  test("huge spans are capped", () => {
    const range = eventDayRange(ev("a", 0, 1e15), 0)
    expect(range?.last).toBe(366)
  })

  test("bucketByDay puts spanning events on every visible day, sorted", () => {
    const events = [
      ev("late", at(zone, dec4, 15), at(zone, dec4, 16)),
      ev("night", at(zone, dec4, 23), at(zone, dec4 + 1, 2)),
      ev("early", at(zone, dec4, 9), at(zone, dec4, 10)),
      ev("allday", at(zone, dec4, 0), at(zone, dec4 + 1, 0), true),
      ev("outside", at(zone, dec4 + 10, 9), at(zone, dec4 + 10, 10)),
      ev("bad", Number.NaN, Number.NaN),
    ]
    const buckets = bucketByDay(events, dec4, dec4 + 6, zone)
    expect(buckets.get(dec4)?.map((e) => e.id)).toEqual(["allday", "early", "late", "night"])
    expect(buckets.get(dec4 + 1)?.map((e) => e.id)).toEqual(["night"])
    expect(buckets.has(dec4 + 2)).toBe(false)
    expect(bucketByDay(events, dec4, dec4 - 1, zone).size).toBe(0)
    expect(bucketByDay(events, Number.NaN, dec4, zone).size).toBe(0)
  })

  test("compareEvents is total and deterministic", () => {
    const a = ev("a", 0, HOUR)
    const b = ev("b", 0, HOUR)
    const longer = ev("c", 0, 2 * HOUR)
    expect(compareEvents(a, b)).toBeLessThan(0)
    expect(compareEvents(b, a)).toBeGreaterThan(0)
    expect(compareEvents(a, a)).toBe(0)
    expect(compareEvents(longer, a)).toBeLessThan(0)
    expect(compareEvents(ev("x", Number.NaN, 0), a)).toBeGreaterThan(0)
  })

  test("groupByStartDay groups and orders days", () => {
    const groups = groupByStartDay(
      [
        ev("b", at(zone, dec4 + 1, 9), at(zone, dec4 + 1, 10)),
        ev("a", at(zone, dec4, 9), at(zone, dec4, 10)),
        ev("x", Number.NaN, 0),
      ],
      zone,
    )
    expect(groups.map((g) => [g.day, g.events.map((e) => e.id)])).toEqual([
      [dec4, ["a"]],
      [dec4 + 1, ["b"]],
    ])
    expect(groupByStartDay([], zone)).toEqual([])
  })

  test("pageOf clamps pages and sizes", () => {
    const items = Array.from({ length: 10 }, (_, i) => i)
    expect(pageOf(items, 0, 4)).toEqual({ items: [0, 1, 2, 3], page: 0, pageCount: 3 })
    expect(pageOf(items, 2, 4)).toEqual({ items: [8, 9], page: 2, pageCount: 3 })
    expect(pageOf(items, 99, 4).page).toBe(2)
    expect(pageOf(items, -3, 4).page).toBe(0)
    expect(pageOf(items, Number.NaN, Number.NaN)).toEqual({ items: [0, 1, 2, 3, 4, 5, 6], page: 0, pageCount: 2 })
    expect(pageOf([], 0, 4)).toEqual({ items: [], page: 0, pageCount: 1 })
  })

  test("pastEvents keeps only ended events in end order", () => {
    const now = at(zone, dec4, 12)
    const ids = pastEvents(
      [
        ev("b", at(zone, dec4, 10), at(zone, dec4, 11)),
        ev("a", at(zone, dec4, 8), at(zone, dec4, 9)),
        ev("now", at(zone, dec4, 11), at(zone, dec4, 13)),
        ev("bad", Number.NaN, 0),
      ],
      now,
    ).map((e) => e.id)
    expect(ids).toEqual(["a", "b"])
    expect(pastEvents([ev("a", 0, 1)], Number.NaN)).toEqual([])
  })
})

describe("layoutDay", () => {
  const zone = 60
  const t = (hour: number, minute = 0) => at(zone, dec4, hour, minute)
  const lanes = (events: CalendarEventTiming[], options = {}) =>
    layoutDay(events, dec4, zone, options).map((item) => [item.event.id, item.lane, item.lanes])

  test("separate events share one lane", () => {
    expect(lanes([ev("a", t(9), t(10)), ev("b", t(10), t(11))])).toEqual([
      ["a", 0, 1],
      ["b", 0, 1],
    ])
  })

  test("overlapping events split into lanes and clusters reset", () => {
    expect(
      lanes([
        ev("c", t(9, 30), t(10, 30)),
        ev("a", t(9), t(10)),
        ev("b", t(9), t(11)),
        ev("d", t(10, 30), t(11)),
        ev("e", t(13), t(14)),
      ]),
    ).toEqual([
      ["b", 0, 3],
      ["a", 1, 3],
      ["c", 2, 3],
      ["d", 1, 3],
      ["e", 0, 1],
    ])
  })

  test("the result does not depend on input order", () => {
    const events = [ev("a", t(9), t(10)), ev("b", t(9), t(10)), ev("c", t(9, 30), t(11)), ev("d", t(10), t(12))]
    const forward = lanes(events)
    expect(lanes(events.toReversed())).toEqual(forward)
    expect(lanes([events[2], events[0], events[3], events[1]].filter((e) => e !== undefined))).toEqual(forward)
  })

  test("positions are fractions of the visible window", () => {
    const [item] = layoutDay([ev("a", t(12), t(18))], dec4, zone, { startHour: 6, endHour: 18 })
    expect(item?.top).toBeCloseTo(0.5)
    expect(item?.height).toBeCloseTo(0.5)
    const [full] = layoutDay([ev("a", t(6), t(12))], dec4, zone)
    expect(full?.top).toBeCloseTo(0.25)
    expect(full?.height).toBeCloseTo(0.25)
  })

  test("events spanning midnight are clipped on both days", () => {
    const night = ev("n", t(22), at(zone, dec4 + 1, 2))
    const [today] = layoutDay([night], dec4, zone)
    expect(today?.top).toBeCloseTo(22 / 24)
    expect(today?.height).toBeCloseTo(2 / 24)
    expect(today?.clippedEnd).toBe(true)
    const [tomorrow] = layoutDay([night], dec4 + 1, zone)
    expect(tomorrow?.top).toBe(0)
    expect(tomorrow?.height).toBeCloseTo(2 / 24)
    expect(tomorrow?.clippedStart).toBe(true)
  })

  test("events outside the window, all-day and junk are skipped", () => {
    expect(
      lanes(
        [
          ev("early", t(5), t(6)),
          ev("allday", t(0), at(zone, dec4 + 1, 0), true),
          ev("long", t(1), at(zone, dec4 + 1, 2)),
          ev("bad", Number.NaN, Number.NaN),
          ev("in", t(8), t(9)),
        ],
        { startHour: 7, endHour: 20 },
      ),
    ).toEqual([["in", 0, 1]])
  })

  test("zero-length events get a minimum height and still collide", () => {
    const items = layoutDay([ev("a", t(9), t(9)), ev("b", t(9, 5), t(9, 30))], dec4, zone)
    expect(items.map((item) => [item.event.id, item.lane])).toEqual([
      ["a", 0],
      ["b", 1],
    ])
    expect(items[0]?.height).toBeCloseTo(15 / (24 * 60))
  })

  test("an empty day has no items", () => {
    expect(layoutDay([], dec4, zone)).toEqual([])
  })

  test("hourWindow sanitises hours", () => {
    expect(hourWindow()).toEqual({ startHour: 0, endHour: 24 })
    expect(hourWindow(7, 23)).toEqual({ startHour: 7, endHour: 23 })
    expect(hourWindow(20, 10)).toEqual({ startHour: 20, endHour: 21 })
    expect(hourWindow(-5, 99)).toEqual({ startHour: 0, endHour: 24 })
    expect(hourWindow(Number.NaN, Number.NaN)).toEqual({ startHour: 0, endHour: 24 })
  })

  test("nowOffset places the now line inside the window only", () => {
    expect(nowOffset(t(12), dec4, zone)).toBeCloseTo(0.5)
    expect(nowOffset(t(12), dec4, zone, 6, 18)).toBeCloseTo(0.5)
    expect(nowOffset(t(5), dec4, zone, 6, 18)).toBeNull()
    expect(nowOffset(t(12), dec4 + 1, zone)).toBeNull()
    expect(nowOffset(Number.NaN, dec4, zone)).toBeNull()
  })
})
