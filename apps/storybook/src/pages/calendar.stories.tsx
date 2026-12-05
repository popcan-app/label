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
} from "@popcan/ui"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { useMemo, useState } from "react"
import { fn } from "storybook/test"
import { asleep, now, sampleEvents, sources, today, zone } from "./calendar-data"
import { PageShell } from "./page-shell"

type Mode = "week" | "month" | "year"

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
