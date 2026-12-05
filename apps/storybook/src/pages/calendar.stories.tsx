import {
  Button,
  CalendarList,
  CalendarSourceToggles,
  Empty,
  EventDetailDialog,
  IconButton,
  MonthGrid,
  PastDeck,
  SegmentedControl,
  SegmentedControlItem,
  WeekGrid,
  YearGrid,
  addMonths,
  calendarMonths,
  calendarWeekdays,
  civilFromDays,
  dayOf,
  dayStart,
  daysFromCivil,
  formatTimeOf,
  formatWeekRange,
  startOfWeek,
  weekdayOf,
  cn,
  type CalendarEvent,
  type CalendarEventDetail,
  type CalendarSource,
  type EventTone,
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"
import { PageShell } from "./page-shell"

type Mode = "week" | "month" | "year"

interface Source {
  id: string
  name: string
  device: string
  deviceId: string
  tone: EventTone
}

const zone = 60
const HOUR = 3_600_000
const MINUTE = 60_000
const today = daysFromCivil(2026, 11, 4)

const at = (day: number, hour: number, minute = 0) => dayStart(today + day, zone) + hour * HOUR + minute * MINUTE

const now = at(0, 14, 20)

const sources: Source[] = [
  { id: "work", name: "Work", device: "Phone 6.1″", deviceId: "phone", tone: "primary" },
  { id: "home", name: "Home", device: "Daily", deviceId: "daily", tone: "ok" },
  { id: "deliveries", name: "Deliveries", device: "Daily", deviceId: "daily", tone: "warn" },
  { id: "fitness", name: "FitTrail", device: "Daily", deviceId: "daily", tone: "danger" },
  { id: "study", name: "Study", device: "Tablet 11″", deviceId: "tablet", tone: "agent" },
]

const asleep = new Set(["tablet"])

const notes: Record<string, string> = {
  "Design review: device stage": "Bring the stage mockups.\nAsk about the tablet frame.",
  "Dinner at Café Example": "Table for four, booked under Mira.",
}

type Row = [number, number, number, number, number, string, string]

const rows: Row[] = [
  [-1, 9, 0, 10, 0, "work", "Sprint planning"],
  [-1, 18, 30, 19, 30, "fitness", "Evening run"],
  [-2, 12, 0, 13, 0, "home", "Lunch with Mira"],
  [0, 9, 30, 10, 0, "work", "Stand-up"],
  [0, 11, 0, 12, 0, "study", "Spanish lesson"],
  [0, 12, 30, 13, 15, "home", "Pick up dry cleaning"],
  [0, 13, 45, 15, 0, "work", "Design review: device stage"],
  [0, 14, 0, 14, 30, "fitness", "Stretching"],
  [0, 16, 0, 18, 0, "deliveries", "Parcel EX-2041 arrives"],
  [0, 19, 0, 21, 0, "home", "Dinner at Café Example"],
  [1, 8, 0, 8, 45, "fitness", "Morning swim"],
  [1, 10, 0, 11, 30, "work", "Customer call: Example Corp"],
  [1, 15, 0, 16, 0, "study", "Exam prep: chapter 7 and the very long title that never ends in one line"],
  [2, 10, 0, 13, 0, "home", "Farmers market"],
  [2, 17, 0, 18, 0, "deliveries", "Locker pickup"],
  [3, 11, 0, 12, 0, "home", "Call parents"],
  [-3, 9, 0, 17, 0, "work", "Offsite"],
  [5, 9, 0, 10, 0, "work", "Retro"],
  [8, 14, 0, 15, 0, "study", "Exam"],
  [12, 19, 0, 22, 0, "home", "Concert"],
  [-9, 10, 0, 11, 0, "work", "1:1"],
  [17, 0, 0, 23, 59, "home", "Holiday trip"],
  [20, 9, 0, 10, 0, "fitness", "Race day"],
]

const sampleEvents: CalendarEventDetail[] = rows.map(([day, sh, sm, eh, em, key, title], index) => {
  const source = sources.find((s) => s.id === key) ?? sources[0]
  return {
    id: `e${index}`,
    title,
    start: at(day, sh, sm),
    end: at(day, eh, em),
    calendar: source?.name,
    source: source?.device,
    deviceId: source?.deviceId,
    tone: source?.tone,
    notes: notes[title],
  }
})

function shortDay(day: number) {
  const date = civilFromDays(day)
  return `${calendarWeekdays[weekdayOf(day)] ?? ""} ${date.day} ${(calendarMonths[date.month] ?? "").slice(0, 3)}`
}

function monthTitle(day: number) {
  const date = civilFromDays(day)
  return `${calendarMonths[date.month] ?? ""} ${date.year}`
}

function viewTitle(mode: Mode, anchor: number) {
  if (mode === "year") return String(civilFromDays(anchor).year)
  if (mode === "month") return monthTitle(anchor)
  const first = startOfWeek(anchor, 1)
  return formatWeekRange(first, first + 6)
}

function shift(mode: Mode, anchor: number, step: number) {
  if (mode === "week") return anchor + step * 7
  const date = civilFromDays(anchor)
  if (mode === "month") {
    const next = addMonths(date.year, date.month, step)
    return daysFromCivil(next.year, next.month, 1)
  }
  return daysFromCivil(date.year + step, 0, 1)
}

const calendarIcon = <CalendarDays aria-hidden />

const noCalendars = (
  <Empty icon={calendarIcon} title="No calendars yet" description="Calendars from your devices show here." />
)

const openOnDevice = fn()

const nothingComing = (
  <Empty icon={calendarIcon} title="Nothing coming up" description="Events from device calendars show here." />
)

function NowAndNext({
  events,
  sourceRows,
  hidden,
  onToggle,
  onSelect,
}: {
  events: readonly CalendarEvent[]
  sourceRows: readonly CalendarSource[]
  hidden: ReadonlySet<string>
  onToggle: (id: string, on: boolean) => void
  onSelect: (event: CalendarEvent) => void
}) {
  const upcoming = events.filter((e) => e.end > now).toSorted((a, b) => a.start - b.start)
  return (
    <div className="grid min-w-0 content-start">
      <div className="sticky top-0 z-10 flex min-h-9.5 min-w-0 items-center gap-2 border-b border-border bg-background/88 px-3 py-1.5 backdrop-blur-sm">
        <h2 className="min-w-0 flex-1 truncate text-sm font-semibold">Now and next</h2>
        <span className="shrink-0 text-label text-muted-foreground tabular-nums">
          {shortDay(today)} · {formatTimeOf(now, zone)}
        </span>
      </div>
      <div className="grid min-w-0 content-start gap-2.5 px-4.5 pt-2.5 pb-4">
        <PastDeck
          events={events.filter((e) => dayOf(e.start, zone) === today)}
          now={now}
          timeZone={zone}
          onSelect={onSelect}
        />
        <CalendarList
          events={upcoming.slice(0, 7)}
          now={now}
          timeZone={zone}
          grouped={false}
          maxItems={7}
          onSelect={onSelect}
          empty={nothingComing}
        />
        <CalendarSourceToggles
          className="mt-2"
          sources={sourceRows}
          hiddenIds={hidden}
          onToggle={onToggle}
          empty={noCalendars}
        />
      </div>
    </div>
  )
}

function CalendarPage({
  events = sampleEvents,
  initialMode = "week",
}: {
  events?: CalendarEventDetail[]
  initialMode?: Mode
}) {
  const [mode, setMode] = useState<Mode>(initialMode)
  const [anchor, setAnchor] = useState(today)
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set())
  const [selected, setSelected] = useState<CalendarEventDetail | null>(null)
  const select = (event: CalendarEvent) => setSelected(events.find((e) => e.id === event.id) ?? null)
  const sourceRows: CalendarSource[] = sources.map((source) => ({
    id: source.id,
    name: source.name,
    device: source.device,
    tone: source.tone,
    count: events.filter((e) => e.calendar === source.name).length,
  }))
  const visible = events.filter((e) => !hidden.has(sources.find((s) => s.name === e.calendar)?.id ?? ""))
  const anchorDate = civilFromDays(anchor)
  const toggle = (id: string, on: boolean) => {
    const next = new Set(hidden)
    if (on) next.delete(id)
    else next.add(id)
    setHidden(next)
  }
  const viewSwitch = useMemo(
    () => (
      <SegmentedControl aria-label="Calendar view" value={mode} onValueChange={(v) => setMode(v as Mode)}>
        <SegmentedControlItem value="week">Week</SegmentedControlItem>
        <SegmentedControlItem value="month">Month</SegmentedControlItem>
        <SegmentedControlItem value="year">Year</SegmentedControlItem>
      </SegmentedControl>
    ),
    [mode],
  )
  const shownCount = visible.length
  const status = useMemo(
    () => (
      <span className="tabular-nums">
        {shownCount} events from {sources.length - hidden.size} calendars
      </span>
    ),
    [shownCount, hidden.size],
  )
  return (
    <PageShell
      section="calendar"
      title="Calendar"
      subtitle="Merged from every device"
      tabs={viewSwitch}
      actions={
        <>
          <IconButton label="Previous" onClick={() => setAnchor(shift(mode, anchor, -1))}>
            <ChevronLeft aria-hidden className="rtl:rotate-180" />
          </IconButton>
          <Button size="sm" variant="flat" onClick={() => setAnchor(today)}>
            Today
          </Button>
          <IconButton label="Next" onClick={() => setAnchor(shift(mode, anchor, 1))}>
            <ChevronRight aria-hidden className="rtl:rotate-180" />
          </IconButton>
        </>
      }
      status={status}
    >
      <div className="flex h-full min-h-0 min-w-0">
        <aside
          aria-label="Now and next"
          className="w-80 max-w-[45%] min-w-0 shrink-0 overflow-y-auto border-e border-border bg-background"
        >
          <NowAndNext events={visible} sourceRows={sourceRows} hidden={hidden} onToggle={toggle} onSelect={select} />
        </aside>
        <section aria-labelledby="calendar-title" className="flex min-h-0 min-w-0 flex-1 flex-col bg-surface">
          <h2
            id="calendar-title"
            className="min-w-0 truncate px-4.5 pt-3 pb-2 text-base font-semibold tracking-tight tabular-nums"
          >
            {viewTitle(mode, anchor)}
          </h2>
          <div
            className={cn(
              "grid min-h-0 min-w-0 flex-1",
              mode === "month" && "px-3 pb-3",
              mode === "year" && "overflow-y-auto px-4.5 pb-4.5",
            )}
          >
            {mode === "week" && (
              <WeekGrid
                events={visible}
                anchor={dayStart(anchor, zone)}
                now={now}
                timeZone={zone}
                startHour={7}
                endHour={23}
                scrollToHour={8}
                label="Week"
                onEventSelect={select}
                onDaySelect={fn()}
              />
            )}
            {mode === "month" && (
              <MonthGrid
                events={visible}
                year={anchorDate.year}
                month={anchorDate.month}
                now={now}
                timeZone={zone}
                label={monthTitle(anchor)}
                onEventSelect={select}
                onDaySelect={fn()}
              />
            )}
            {mode === "year" && (
              <YearGrid
                events={visible}
                year={anchorDate.year}
                now={now}
                timeZone={zone}
                label={String(anchorDate.year)}
                onMonthSelect={(month) => {
                  setAnchor(daysFromCivil(anchorDate.year, month, 1))
                  setMode("month")
                }}
              />
            )}
          </div>
        </section>
      </div>
      <EventDetailDialog
        event={selected}
        now={now}
        timeZone={zone}
        onClose={() => setSelected(null)}
        onOpenOnDevice={openOnDevice}
        openDisabledReason={
          selected?.deviceId && asleep.has(selected.deviceId)
            ? `${selected.source ?? "The device"} is asleep. Wake it from Devices to open the event.`
            : undefined
        }
      />
    </PageShell>
  )
}

const meta = {
  title: "Pages/Calendar",
  parameters: { layout: "fullscreen" },
  tags: ["!autodocs"],
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = { render: () => <CalendarPage /> }

export const Month: Story = { render: () => <CalendarPage initialMode="month" /> }

export const Year: Story = { render: () => <CalendarPage initialMode="year" /> }

export const NoEvents: Story = { render: () => <CalendarPage events={[]} /> }
