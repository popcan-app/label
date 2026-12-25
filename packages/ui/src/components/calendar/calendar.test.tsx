import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { CalendarList } from "./calendar-list"
import { EventCard, type CalendarEvent } from "./event-card"
import { MonthGrid } from "./month-grid"
import { PastDeck } from "./past-deck"
import { storyAt, storyEvents, storyHostile, storyNow, storyZone } from "@popcan/storybook-kit"
import { WeekGrid } from "./week-grid"
import { YearGrid } from "./year-grid"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const time = { now: storyNow, timeZone: storyZone }
const count = (markup: string, needle: string) => markup.split(needle).length - 1

const running: CalendarEvent = {
  id: "run",
  title: "Design review",
  calendar: "Work",
  source: "Daily",
  location: "Room 4",
  start: storyAt(0, 14, 0),
  end: storyAt(0, 15, 0),
}

function expectSafe(markup: string) {
  expect(markup).not.toContain("<img")
  expect(markup).not.toContain("<script")
  expect(markup).not.toContain("<b>")
  expect(markup).toContain("&lt;img")
}

describe("EventCard", () => {
  test("shows elapsed progress for an event in progress", () => {
    const markup = html(<EventCard event={running} {...time} />)
    expect(markup).toContain('data-slot="event-card"')
    expect(markup).toContain('data-phase="now"')
    expect(markup).toContain('data-slot="event-card-fill"')
    expect(markup).toContain("Now · 40 min left")
    expect(markup).toContain("33% elapsed")
    expect(markup).toContain("14:00–15:00")
    expect(markup).toContain("Daily · Work")
    expect(markup).toContain('dir="auto"')
    expect(markup).not.toContain("<button")
  })

  test.each([
    ["soon", storyAt(0, 15, 0), storyAt(0, 16, 0), "In 40 min", true],
    ["later", storyAt(1, 9, 0), storyAt(1, 10, 0), "Sat 09:00", false],
    ["past", storyAt(0, 9, 0), storyAt(0, 10, 0), "Ended 10:00", false],
  ])("%s phase", (phase, start, end, label, fill) => {
    const markup = html(<EventCard event={{ ...running, start, end }} {...time} />)
    expect(markup).toContain(`data-phase="${phase}"`)
    expect(markup).toContain(label)
    expect(markup.includes('data-slot="event-card-fill"')).toBe(fill)
  })

  test("a selectable card has one named button described by its details", () => {
    const markup = html(<EventCard event={running} onSelect={noop} {...time} />)
    expect(count(markup, "<button")).toBe(1)
    expect(markup).toMatch(
      /<button type="button" data-slot="event-card-title"[^>]*aria-describedby="[^"]+ [^"]+-status"/,
    )
  })

  test("hostile text is escaped", () => {
    expectSafe(html(<EventCard event={storyHostile} onSelect={noop} {...time} />))
  })

  test("invalid times render without a range or crash", () => {
    const markup = html(<EventCard event={{ ...running, start: Number.NaN, end: Number.NaN }} {...time} />)
    expect(markup).toContain('data-phase="later"')
  })
})

describe("PastDeck", () => {
  const today = storyEvents.filter(
    (event) => !event.allDay && event.start >= storyAt(0, 0) && event.start < storyAt(1, 0),
  )

  test("collapsed shows a stack of the most recent and one toggle", () => {
    const markup = html(<PastDeck events={today} stackSize={2} {...time} />)
    expect(markup).toContain('data-state="closed"')
    expect(count(markup, 'data-slot="past-deck-card"')).toBe(2)
    expect(count(markup, "opacity-100")).toBe(2)
    expect(markup).not.toContain("opacity-60")
    expect(markup).toContain('aria-expanded="false"')
    expect(markup).toContain("3 earlier today")
    expect(markup).toContain("Pick up dry cleaning")
    expect(markup).not.toContain("Stand-up")
    expect(count(markup, "<button")).toBe(1)
  })

  test("expanded lists every past event with a hide toggle", () => {
    const markup = html(<PastDeck events={today} defaultOpen onSelect={noop} {...time} />)
    expect(markup).toContain('data-state="open"')
    expect(markup).toContain('aria-expanded="true"')
    expect(markup).toContain("Hide earlier")
    expect(count(markup, 'data-slot="event-card"')).toBe(3)
    expect(markup).not.toContain("Parcel EX-2041")
  })

  test("caps expanded items and says how many are hidden", () => {
    const markup = html(<PastDeck events={today} defaultOpen maxItems={2} {...time} />)
    expect(count(markup, 'data-slot="event-card"')).toBe(2)
    expect(markup).toContain("1 more not shown")
  })

  test("the toggle stays one button in both states", () => {
    const closed = html(<PastDeck events={today} {...time} />)
    const open = html(<PastDeck events={today} defaultOpen {...time} />)
    expect(closed).toMatch(/<button type="button" data-slot="past-deck-toggle" aria-expanded="false"/)
    expect(open).toMatch(
      /<button type="button" data-slot="past-deck-toggle" aria-expanded="true" aria-controls="[^"]+"/,
    )
    expect(count(open, 'data-slot="past-deck-toggle"')).toBe(1)
  })

  test("renders nothing without past events", () => {
    expect(html(<PastDeck events={[]} {...time} />)).toBe("")
  })
})

describe("WeekGrid", () => {
  test("renders seven days, today, the now line and all-day row", () => {
    const markup = html(<WeekGrid events={storyEvents} anchor={storyNow} label="Week" onEventSelect={noop} {...time} />)
    expect(markup).toContain('data-slot="week-grid"')
    expect(count(markup, 'data-slot="week-grid-day"')).toBe(7)
    expect(count(markup, 'aria-current="date"')).toBe(1)
    expect(count(markup, 'data-slot="week-grid-now"')).toBe(1)
    expect(markup).toContain('data-slot="week-grid-all-day"')
    expect(markup).toContain("Birthday")
    expect(markup).toContain("Mon 30 November 2026")
    expect(markup).toContain('data-phase="now"')
    expect(markup).toContain("Night train to Example City")
  })

  test("splits overlapping events into lanes", () => {
    const markup = html(<WeekGrid events={storyEvents} anchor={storyNow} {...time} />)
    expect(markup).toMatch(/data-lane="1"/)
    expect(markup).toMatch(/inset-inline-start:calc\(50% \+ 2px\)/)
  })

  test("week start and day count are props", () => {
    const markup = html(<WeekGrid events={[]} anchor={storyNow} weekStart={0} days={3} {...time} />)
    expect(count(markup, 'data-slot="week-grid-day"')).toBe(3)
    expect(markup).toContain("Sun 29 November 2026")
    expect(markup).not.toContain('data-slot="week-grid-all-day"')
  })

  test("no now line outside the shown week and read-only has no buttons", () => {
    const markup = html(<WeekGrid events={storyEvents} anchor={storyAt(14, 0)} {...time} />)
    expect(markup).not.toContain('data-slot="week-grid-now"')
    expect(markup).not.toContain("<button")
  })

  test("hostile titles are escaped", () => {
    expectSafe(html(<WeekGrid events={[storyHostile]} anchor={storyNow} onEventSelect={noop} {...time} />))
  })
})

describe("MonthGrid", () => {
  test("renders six weeks with outside days, today and capped events", () => {
    const markup = html(
      <MonthGrid events={storyEvents} year={2026} month={11} maxPerDay={2} onDaySelect={noop} {...time} />,
    )
    expect(count(markup, 'data-slot="month-grid-day"')).toBe(42)
    expect(count(markup, "data-outside")).toBe(42 - 31)
    expect(count(markup, 'aria-current="date"')).toBe(1)
    expect(markup).toContain("+6 more")
    expect(markup).toContain('data-slot="month-grid-more"')
  })

  test("flexible weeks and an empty month", () => {
    const markup = html(<MonthGrid events={[]} year={2027} month={1} fixedWeeks={false} {...time} />)
    expect(count(markup, 'data-slot="month-grid-day"')).toBe(28)
    expect(markup).not.toContain('data-slot="month-grid-event"')
    expect(markup).not.toContain('aria-current="date"')
  })

  test("hostile titles are escaped", () => {
    expectSafe(html(<MonthGrid events={[storyHostile]} year={2026} month={11} {...time} />))
  })
})

describe("YearGrid", () => {
  test("renders twelve months with density and today", () => {
    const markup = html(<YearGrid events={storyEvents} year={2026} onMonthSelect={noop} {...time} />)
    expect(count(markup, 'data-slot="year-grid-month"')).toBe(12)
    expect(count(markup, "<button")).toBe(12)
    expect(count(markup, "data-today")).toBe(1)
    expect(markup).toContain('data-level="4"')
    expect(markup).toMatch(/aria-label="December 2026, \d+ events"/)
    expect(markup).toContain("0 events")
  })

  test("invalid years render no months", () => {
    expect(html(<YearGrid events={[]} year={Number.NaN} {...time} />)).not.toContain("year-grid-month")
  })
})

describe("CalendarList", () => {
  const upcoming = storyEvents.filter((event) => event.end > storyNow)

  test("groups by day with today and tomorrow headings", () => {
    const markup = html(<CalendarList events={upcoming} {...time} />)
    expect(markup).toContain("Today · Fri 4 December 2026")
    expect(markup).toContain("Tomorrow · Sat 5 December 2026")
    expect(markup).toMatch(/<section[^>]*aria-labelledby=/)
    expect(markup).toContain('data-slot="calendar-list-paging"')
    expect(markup).toContain("1 of ")
    expect(markup).toMatch(/<button[^>]*disabled=""[^>]*>.*Earlier/)
  })

  test("pages are clamped and bounded", () => {
    const markup = html(<CalendarList events={upcoming} page={99} pageSize={2} {...time} />)
    expect(count(markup, 'data-slot="calendar-list-day"')).toBeLessThanOrEqual(2)
    expect(markup).toMatch(/<button[^>]*disabled=""[^>]*><span class="truncate">Later/)
  })

  test("caps events per day and says how many are hidden", () => {
    const crowded: CalendarEvent[] = Array.from({ length: 30 }, (_, index) => ({
      id: `c${index}`,
      title: `Crowded ${index}`,
      start: storyAt(1, 8, index),
      end: storyAt(1, 9, index),
    }))
    const markup = html(<CalendarList events={crowded} maxPerDay={4} {...time} />)
    expect(count(markup, 'data-slot="event-card"')).toBe(4)
    expect(markup).toContain("26 more this day")
  })

  test("empty state and one page without paging", () => {
    expect(html(<CalendarList events={[]} {...time} />)).toContain("Nothing scheduled")
    expect(html(<CalendarList events={[running]} {...time} />)).not.toContain("calendar-list-paging")
  })

  test("flat layout lists events without day headings or paging", () => {
    const markup = html(<CalendarList events={upcoming} grouped={false} maxItems={2} {...time} />)
    expect(markup).toContain('data-layout="flat"')
    expect(markup).not.toContain("<h3")
    expect(markup).not.toContain("calendar-list-paging")
    expect(count(markup, 'data-slot="event-card"')).toBe(2)
  })

  test("hostile titles are escaped", () => {
    expectSafe(html(<CalendarList events={[storyHostile]} onSelect={noop} {...time} />))
  })
})
