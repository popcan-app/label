import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { formatUtcOffset } from "./calendar-math"
import { CalendarSourceToggles, groupSourcesByDevice, type CalendarSource } from "./calendar-source-toggles"
import {
  clipNotes,
  EventDetail,
  EventDetailDialog,
  eventWhenText,
  type CalendarEventDetail,
} from "./event-detail-dialog"
import { storyAt, storyNow, storyZone } from "@popcan/storybook-kit"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const time = { now: storyNow, timeZone: storyZone }
const hostile = "<img src=x onerror=alert(1)>‮evil<script>alert(1)</script>"

const review: CalendarEventDetail = {
  id: "ev1",
  title: "Design review",
  calendar: "Work",
  source: "Phone 6.1″",
  deviceId: "phone",
  location: "Room 4",
  notes: "Bring the stage mockups.\nSecond line.",
  start: storyAt(0, 13, 45),
  end: storyAt(0, 15, 0),
}

describe("formatUtcOffset", () => {
  test("writes signed hours and minutes and clamps junk", () => {
    expect(formatUtcOffset(60, 0)).toBe("UTC+01:00")
    expect(formatUtcOffset(-330, 0)).toBe("UTC−05:30")
    expect(formatUtcOffset(0, 0)).toBe("UTC+00:00")
    expect(formatUtcOffset(Number.NaN, 0)).toBe("UTC+00:00")
    expect(formatUtcOffset(99_999, 0)).toBe("UTC+18:00")
  })
})

describe("eventWhenText", () => {
  test("timed events carry the zone, all-day ones say so", () => {
    expect(eventWhenText(review, storyZone, { allDay: "All day" })).toBe("Fri 4 December 2026, 13:45–15:00 (UTC+01:00)")
    expect(eventWhenText(review, storyZone, { allDay: "All day", zoneLabel: "CET" })).toContain("(CET)")
    const trip = { id: "t", title: "Trip", start: storyAt(1, 0, 0), end: storyAt(3, 0, 0), allDay: true }
    expect(eventWhenText(trip, storyZone, { allDay: "All day" })).toBe(
      "Sat 5 December 2026 – Sun 6 December 2026, All day",
    )
    expect(eventWhenText({ id: "x", title: "x", start: Number.NaN, end: 0 }, storyZone, { allDay: "All day" })).toBe("")
  })
})

describe("clipNotes", () => {
  test("caps by characters, not code units", () => {
    expect(clipNotes(undefined, 10)).toBe("")
    expect(clipNotes("  short  ", 10)).toBe("short")
    expect(clipNotes("😀😀😀", 2)).toBe("😀😀…")
    expect(clipNotes("abc", Number.NaN)).toBe("abc")
  })
})

describe("EventDetail", () => {
  test("shows the facts, notes as plain text and the open action", () => {
    const markup = html(<EventDetail event={review} {...time} onOpenOnDevice={noop} />)
    expect(markup).toContain('data-slot="event-detail"')
    expect(markup).toContain("13:45–15:00 (UTC+01:00)")
    expect(markup).toContain(">Room 4<")
    expect(markup).toContain(">Work<")
    expect(markup).toContain(">Phone 6.1″<")
    expect(markup).toContain("whitespace-pre-wrap")
    expect(markup).toContain("Bring the stage mockups.\nSecond line.")
    expect(markup).toContain("Open on device")
    expect(markup).not.toContain('disabled=""')
  })

  test("asleep device disables the action and says why", () => {
    const markup = html(
      <EventDetail event={review} {...time} onOpenOnDevice={noop} openDisabledReason="Phone 6.1″ is asleep." />,
    )
    expect(markup).toMatch(/<button[^>]*disabled=""[^>]*aria-describedby="([^"]+)"/)
    const id = /aria-describedby="([^"]+)"/.exec(markup)?.[1] ?? "missing"
    expect(markup).toContain(`id="${id}"`)
    expect(markup).toContain("Phone 6.1″ is asleep.")
  })

  test("no action without a handler or a device id", () => {
    expect(html(<EventDetail event={review} {...time} />)).not.toContain("Open on device")
    expect(
      html(<EventDetail event={{ ...review, deviceId: undefined }} {...time} onOpenOnDevice={noop} />),
    ).not.toContain("Open on device")
  })

  test("labels translate and hostile event text stays text", () => {
    const markup = html(
      <EventDetail
        event={{ ...review, title: hostile, location: hostile, notes: hostile, calendar: hostile }}
        {...time}
        onOpenOnDevice={noop}
        labels={{ openOnDevice: "Auf dem Gerät öffnen", notes: "Notizen" }}
      />,
    )
    expect(markup).toContain("Auf dem Gerät öffnen")
    expect(markup).toContain(">Notizen<")
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })

  test("a closed dialog renders nothing", () => {
    expect(html(<EventDetailDialog event={null} onClose={noop} {...time} />)).toBe("")
  })
})

const noCalendars = <p>No calendars yet</p>

const sources: CalendarSource[] = [
  { id: "work", name: "Work", device: "Phone 6.1″", tone: "primary", count: 12 },
  { id: "home", name: "Home", device: "Daily", tone: "ok", count: 1 },
  { id: "fit", name: "FitTrail", device: "Daily", tone: "danger", count: 0 },
]

describe("CalendarSourceToggles", () => {
  test("groups by device in first-seen order", () => {
    expect(groupSourcesByDevice(sources).map((g) => [g.device, g.sources.length])).toEqual([
      ["Phone 6.1″", 1],
      ["Daily", 2],
    ])
  })

  test("a switch per source with counts and a summary", () => {
    const markup = html(<CalendarSourceToggles sources={sources} hiddenIds={["home"]} onToggle={noop} />)
    expect(markup).toContain('data-slot="calendar-source-toggles"')
    expect(markup.match(/role="switch"/g)?.length).toBe(3)
    expect(markup.match(/aria-checked="false"/g)?.length).toBe(1)
    expect(markup).toContain('data-state="hidden"')
    expect(markup).toContain("3 calendars from 2 devices")
    expect(markup).toContain(">12 events<")
    expect(markup).toContain(">1 event<")
    expect(markup).toContain(">0 events<")
    expect(markup).toContain('aria-label="Show Home from Daily"')
    expect(markup).toContain("bg-ok")
  })

  test("disabled with a reason, capped, empty", () => {
    const off = html(
      <CalendarSourceToggles sources={sources} hiddenIds={new Set()} onToggle={noop} disabledReason="Server offline" />,
    )
    expect(off.match(/role="switch"[^>]*disabled=""/g)?.length).toBe(3)
    expect(off).toContain("Server offline")
    const capped = html(<CalendarSourceToggles sources={sources} hiddenIds={[]} onToggle={noop} maxItems={2} />)
    expect(capped.match(/role="switch"/g)?.length).toBe(2)
    expect(capped).toContain(">1 more<")
    const empty = html(<CalendarSourceToggles sources={[]} hiddenIds={[]} onToggle={noop} empty={noCalendars} />)
    expect(empty).toContain("No calendars yet")
    expect(empty).not.toContain("from 0")
  })

  test("hostile names stay text", () => {
    const markup = html(
      <CalendarSourceToggles sources={[{ id: "x", name: hostile, device: hostile }]} hiddenIds={[]} onToggle={noop} />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})
