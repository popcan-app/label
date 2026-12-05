import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { storyAt, storyEvents, storyNow, storyZone } from "@popcan/storybook-kit"
import * as barrel from "./index"
import {
  CalendarList,
  calendarListLabels,
  CalendarSourceToggles,
  calendarSourceTogglesLabels,
  EventDetail,
  eventDetailLabels,
  eventStatusLabels,
  MonthGrid,
  monthGridLabels,
  PastDeck,
  pastDeckLabels,
  WeekGrid,
  weekGridLabels,
  YearGrid,
  yearGridLabels,
  type CalendarEvent,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const time = { now: storyNow, timeZone: storyZone }

const consts: Record<string, unknown> = {
  calendarListLabels,
  calendarSourceTogglesLabels,
  eventDetailLabels,
  eventStatusLabels,
  monthGridLabels,
  pastDeckLabels,
  weekGridLabels,
  yearGridLabels,
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype
}

function expectLabelValues(value: Record<string, unknown>) {
  for (const entry of Object.values(value)) {
    if (isPlainObject(entry)) expectLabelValues(entry)
    else if (typeof entry === "string") expect(entry.trim()).not.toBe("")
    else expect(typeof entry).toBe("function")
  }
}

const review: CalendarEvent = {
  id: "review",
  title: "Design review",
  start: storyAt(0, 9, 0),
  end: storyAt(0, 10, 0),
}

const sameDay: CalendarEvent[] = [
  review,
  Object.assign({}, review, { id: "b" }),
  Object.assign({}, review, { id: "c" }),
]

describe("calendar labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<CalendarList events={[]} {...time} />)).toContain(calendarListLabels.empty)
    expect(
      html(
        <CalendarSourceToggles
          sources={[{ id: "work", name: "Work", device: "Phone" }]}
          hiddenIds={[]}
          onToggle={noop}
        />,
      ),
    ).toContain(calendarSourceTogglesLabels.title)
    expect(html(<EventDetail event={review} {...time} />)).toContain(eventDetailLabels.when)
    expect(html(<MonthGrid events={sameDay} year={2026} month={11} maxPerDay={1} {...time} />)).toContain(
      monthGridLabels.moreLabel(2),
    )
    expect(html(<PastDeck events={sameDay} defaultOpen {...time} />)).toContain(pastDeckLabels.hideLabel)
    expect(html(<WeekGrid events={storyEvents} anchor={storyNow} {...time} />)).toContain(weekGridLabels.allDayLabel)
    expect(html(<YearGrid events={[review]} year={2026} {...time} />)).toContain(yearGridLabels.countLabel(1))
  })
})
