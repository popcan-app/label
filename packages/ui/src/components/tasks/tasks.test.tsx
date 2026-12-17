import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { ActivityTable, type ActivityEntry } from "./activity-table"
import { HostList } from "./host-list"
import { KindPicker } from "./kind-picker"
import { RunStrip, type RunStripRun } from "./run-strip"
import { RunTimeline, type RunStep } from "./run-timeline"
import { ScheduleCard } from "./schedule-card"
import { ScheduleEditor } from "./schedule-editor"
import { TaskDetail } from "./task-detail"
import { taskStatuses } from "./task-format"
import { TaskRow } from "./task-row"
import { TaskStatusPill } from "./task-status"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const now = Date.UTC(2026, 11, 4, 12, 30)
const hostile = "<img src=x onerror=alert(1)>‮<script>"

describe("TaskStatusPill", () => {
  test.each(taskStatuses.map((status) => [status]))("renders %p with text", (status) => {
    const markup = html(<TaskStatusPill status={status} />)
    expect(markup).toContain('data-slot="task-status-pill"')
    expect(markup).toContain(`data-status="${status}"`)
    expect(markup).toMatch(/data-slot="task-status-pill"[^>]*title="[^"]+"/)
    expect(markup).toMatch(/<span class="min-w-0 truncate" dir="auto">[^<]+<\/span>/)
  })

  test("only running shows the live dot", () => {
    expect(html(<TaskStatusPill status="running" />)).toContain('data-slot="pill-live"')
    expect(html(<TaskStatusPill status="done" />)).not.toContain('data-slot="pill-live"')
    expect(html(<TaskStatusPill status="waiting" />)).toContain("Waiting for you")
  })
})

describe("TaskRow", () => {
  test("is a button with name, schedule, next run and status", () => {
    const markup = html(
      <TaskRow
        name="Morning promos"
        kind="script"
        schedule="Every day at 08:00"
        next="Tomorrow 08:00"
        status="done"
        selected
        onClick={noop}
      />,
    )
    expect(markup).toStartWith(
      '<button data-slot="task-row" data-kind="script" data-state="selected" aria-current="true" type="button"',
    )
    expect(markup).toContain('title="Morning promos"')
    expect(markup).toContain("Every day at 08:00")
    expect(markup).toContain('data-status="done"')
  })

  test("shows Off instead of a status when disabled by the owner", () => {
    const markup = html(<TaskRow name="Smoke test" kind="agent" status="failed" enabled={false} />)
    expect(markup).toContain(">Off<")
    expect(markup).not.toContain("task-status-pill")
    expect(markup).not.toContain("aria-current")
  })

  test("escapes hostile names", () => {
    const markup = html(<TaskRow name={hostile} kind="agent" schedule={hostile} next={hostile} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

describe("KindPicker", () => {
  test("is a radio group of two labelled cards", () => {
    const markup = html(
      <KindPicker
        aria-label="Kind"
        defaultValue="agent"
        descriptions={{ script: "No model.", agent: "Follows instructions." }}
      />,
    )
    expect(markup).toContain('role="radiogroup"')
    expect(markup.match(/role="radio"/g)?.length).toBe(2)
    expect(markup).toMatch(
      /aria-checked="true"[^>]*data-state="checked"[^>]*data-slot="kind-picker-item" data-kind="agent"|data-kind="agent"[^>]*aria-checked="true"|aria-checked="true"[^>]*data-kind="agent"/,
    )
    expect(markup).toMatch(/aria-labelledby="[^"]+-script-label"/)
    expect(markup).toMatch(/aria-describedby="[^"]+-agent-description"/)
    expect(markup).toContain("AI agent")
  })

  test("disables a kind", () => {
    const markup = html(<KindPicker aria-label="Kind" disabledKinds={["agent"]} />)
    expect(markup.match(/<button[^>]* disabled=""/g)?.length).toBe(1)
  })
})

describe("ScheduleEditor", () => {
  test("shows the summary line inside the controls box", () => {
    const markup = html(
      <ScheduleEditor now={now} defaultValue={{ kind: "daily", at: 8 * 60 }} summary={`Every day ${hostile}`} />,
    )
    expect(markup).toMatch(
      /data-slot="schedule-editor-controls"[\s\S]*data-slot="schedule-editor-summary"[^>]*>Every day &lt;img/,
    )
    expect(markup).not.toContain("<img")
  })

  test("previews at most five next runs", () => {
    const markup = html(<ScheduleEditor now={now} defaultValue={{ kind: "interval", every: 5, unit: "minutes" }} />)
    expect(markup).toContain('data-slot="schedule-editor"')
    expect(markup.match(/<time /g)?.length).toBe(5)
    expect(markup).toContain('dateTime="2026-12-04T12:35:00.000Z"')
    expect(markup).toContain("Today 12:35")
    expect(markup).toContain("in 5 min")
  })

  test("shows cron errors and hides the preview", () => {
    const markup = html(<ScheduleEditor now={now} defaultValue={{ kind: "cron", expression: "61 * * * *" }} />)
    expect(markup).toContain('aria-invalid="true"')
    expect(markup).toContain("Minute: ")
    expect(markup).toContain("Fix the schedule to see the next runs.")
    expect(markup).not.toContain("<time ")
  })

  test("weekly days are toggle buttons", () => {
    const markup = html(
      <ScheduleEditor
        now={now}
        defaultValue={{ kind: "weekly", days: [1, 3], at: 540 }}
        timeZoneLabel="UTC+2"
        offsetMinutes={120}
      />,
    )
    expect(markup.match(/aria-pressed="true"/g)?.length).toBe(2)
    expect(markup.match(/aria-pressed="false"/g)?.length).toBe(5)
    expect(markup).toContain('value="09:00"')
    expect(markup).toContain("UTC+2")
    expect(markup).toContain('dateTime="2026-12-07T07:00:00.000Z"')
  })

  test("a weekly schedule without days says so", () => {
    const markup = html(<ScheduleEditor now={now} defaultValue={{ kind: "weekly", days: [], at: 540 }} />)
    expect(markup).toContain("Choose at least one day.")
    const describedBy = /role="group" aria-labelledby="[^"]+" aria-describedby="([^"]+)"/.exec(markup)?.[1]
    expect(describedBy).toBeDefined()
    expect(markup).toContain(`<p id="${describedBy}" data-slot="schedule-editor-error"`)
  })

  test("escapes a hostile cron draft", () => {
    const markup = html(<ScheduleEditor now={now} defaultValue={{ kind: "cron", expression: hostile }} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })

  const events = [
    { id: "apk-installed", label: "A new APK is installed" },
    { id: "boot", label: `Device boots ${hostile}` },
  ]

  test("offers the event kind only when events are given", () => {
    const without = html(<ScheduleEditor now={now} defaultValue={{ kind: "daily", at: 540 }} />)
    expect(without).not.toContain("On event")
    const withEvents = html(<ScheduleEditor now={now} events={events} defaultValue={{ kind: "daily", at: 540 }} />)
    expect(withEvents).toContain("On event")
  })

  test("an event schedule has no planned runs and says when it runs", () => {
    const markup = html(
      <ScheduleEditor now={now} events={events} defaultValue={{ kind: "event", event: "apk-installed" }} />,
    )
    expect(markup).toContain("Runs each time the event happens.")
    expect(markup).not.toContain("<time ")
    expect(markup).not.toContain("<img")
  })

  test("an event that is not offered is an error", () => {
    const markup = html(<ScheduleEditor now={now} events={events} defaultValue={{ kind: "event", event: "gone" }} />)
    expect(markup).toContain("Choose an event from the list.")
    expect(markup).toContain("Choose an event")
    expect(markup).toContain("Fix the schedule to see the next runs.")
  })

  test("an interval window shows its times and days and plans inside them", () => {
    const markup = html(
      <ScheduleEditor
        now={now}
        defaultValue={{ kind: "interval", every: 2, unit: "hours", window: { from: 480, to: 1200, days: [1, 5] } }}
      />,
    )
    expect(markup).toContain('data-slot="schedule-editor-window"')
    expect(markup).toContain('value="08:00"')
    expect(markup).toContain('value="20:00"')
    expect(markup).toContain('aria-checked="true"')
    expect(markup.match(/aria-pressed="true"/g)?.length).toBe(2)
    expect(markup).toContain('dateTime="2026-12-04T14:00:00.000Z"')
    expect(markup).toContain('dateTime="2026-12-07T08:00:00.000Z"')
  })

  test("a backwards window is an error", () => {
    const markup = html(
      <ScheduleEditor
        now={now}
        defaultValue={{ kind: "interval", every: 2, unit: "hours", window: { from: 1200, to: 480, days: [] } }}
      />,
    )
    expect(markup).toContain("The window must start before it ends.")
    expect(markup).toContain("Choose at least one day.")
    expect(markup).not.toContain("<time ")
  })

  test("an interval without a window stays unchecked", () => {
    const markup = html(<ScheduleEditor now={now} defaultValue={{ kind: "interval", every: 2, unit: "hours" }} />)
    expect(markup).toContain('aria-checked="false"')
    expect(markup).not.toContain('data-slot="schedule-editor-window"')
  })
})

describe("ScheduleCard", () => {
  const fields = [{ label: "Device", value: "Tablet 11″" }]

  test("pending offers approve and delete", () => {
    const markup = html(
      <ScheduleCard
        title="Weekly digest"
        state="pending"
        fields={fields}
        onApprove={noop}
        onPause={noop}
        onDelete={noop}
      />,
    )
    expect(markup).toContain('data-slot="schedule-card" data-state="pending"')
    expect(markup).toContain("Needs approval")
    expect(markup).toContain(">Approve<")
    expect(markup).not.toContain(">Pause<")
    expect(markup).toContain('data-slot="inline-confirm-trigger"')
    expect(markup).toContain('aria-label="Delete"')
  })

  test("active offers pause, paused offers resume", () => {
    expect(html(<ScheduleCard title="A" state="active" onPause={noop} onResume={noop} />)).toContain(">Pause<")
    const paused = html(<ScheduleCard title="A" state="paused" onPause={noop} onResume={noop} />)
    expect(paused).toContain(">Resume<")
    expect(paused).not.toContain(">Pause<")
  })

  test("busy shows progress and blocks other actions", () => {
    const markup = html(<ScheduleCard title="A" state="pending" busy="approve" onApprove={noop} onDelete={noop} />)
    expect(markup).toContain('aria-busy="true"')
    expect(markup).toContain("motion-safe:animate-spin")
    expect(markup.match(/ disabled=""/g)?.length).toBe(2)
  })

  test("escapes hostile text", () => {
    const markup = html(
      <ScheduleCard title={hostile} summary={hostile} state="active" fields={[{ label: hostile, value: hostile }]} />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

describe("RunStrip", () => {
  const runs: RunStripRun[] = Array.from({ length: 40 }, (_, i) => ({
    id: `r${i}`,
    status: i === 39 ? "running" : i % 10 === 3 ? "failed" : "done",
    label: `Run ${i}`,
  }))

  test("shows the last runs as an image with a summary", () => {
    const markup = html(<RunStrip runs={runs} label="Last runs" maxRuns={10} />)
    expect(markup).toContain('role="img"')
    expect(markup).toContain('aria-label="Last runs: 1 running, 8 succeeded, 1 failed"')
    expect(markup.match(/data-slot="run-strip-run"/g)?.length).toBe(10)
  })

  test("becomes buttons when runs can be selected", () => {
    const markup = html(<RunStrip runs={runs.slice(0, 3)} label="Runs" selectedId="r1" onSelect={noop} />)
    expect(markup).toContain('role="group"')
    expect(markup.match(/<button/g)?.length).toBe(3)
    expect(markup).toContain('aria-label="Run 1" aria-pressed="true"')
  })

  test("zero runs", () => {
    expect(html(<RunStrip runs={[]} label="Runs" />)).toContain('aria-label="Runs"')
  })
})

describe("RunTimeline", () => {
  const steps: RunStep[] = [
    {
      id: "1",
      label: "Opening Parcelo",
      detail: "launch app=Parcelo",
      status: "done",
      startedAt: now,
      durationMs: 4_000,
    },
    { id: "2", label: "Reading parcels", status: "current", startedAt: now + 4_000 },
    { id: "3", label: hostile, detail: hostile, status: "pending" },
  ]

  test("the steps look has no clock and keeps the words for a screen reader", () => {
    const markup = html(<RunTimeline steps={steps} variant="steps" />)
    expect(markup).toContain('data-variant="steps"')
    expect(markup).toContain('aria-current="step"')
    expect(markup).not.toContain("<time")
    expect(markup).not.toContain("<img")
    expect(html(<RunTimeline steps={steps} variant="steps" maxSteps={1} />)).toContain("run-timeline-hidden")
  })

  test("marks the current step and formats times", () => {
    const markup = html(<RunTimeline steps={steps} offsetMinutes={60} />)
    expect(markup).toContain('<ol data-slot="run-timeline"')
    expect(markup).toContain('aria-current="step"')
    expect(markup).toContain('dateTime="2026-12-04T12:30:00.000Z">13:30</time>')
    expect(markup).toContain("4s")
    expect(markup).toContain('<span class="sr-only">In progress: </span>')
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })

  test("caps long runs and says how many are hidden", () => {
    const many: RunStep[] = Array.from({ length: 120 }, (_, i) => ({
      id: String(i),
      label: `Step ${i}`,
      status: "done",
    }))
    const markup = html(<RunTimeline steps={many} maxSteps={10} />)
    expect(markup.match(/data-slot="run-timeline-step"/g)?.length).toBe(10)
    expect(markup).toContain("110 earlier steps")
    expect(markup).toContain("Step 119")
    expect(markup).not.toContain("Step 109<")
  })

  test("empty", () => {
    expect(html(<RunTimeline steps={[]} emptyText="No steps yet" />)).toContain("No steps yet")
  })
})

describe("TaskDetail", () => {
  test("has a heading, kind, status and facts", () => {
    const markup = html(
      <TaskDetail
        name="Track parcels"
        kind="agent"
        status="waiting"
        factsLabel="Facts"
        facts={[{ label: "Device", value: "Daily phone" }]}
      />,
    )
    expect(markup).toMatch(
      /<section data-slot="task-detail" data-kind="agent" aria-labelledby="([^"]+)"[\s\S]*<h2 id="\1"/,
    )
    expect(markup).toContain("AI agent")
    expect(markup).toContain("Waiting for you")
    expect(markup).toContain('data-slot="key-value-grid"')
  })
})

describe("HostList", () => {
  test("lists hosts with labelled remove buttons", () => {
    const markup = html(
      <HostList label="Allowed hosts" hosts={["example.com", "api.example.org"]} onAdd={noop} onRemove={noop} />,
    )
    expect(markup).toContain('role="group"')
    expect(markup).toContain('aria-label="Remove example.com"')
    expect(markup).toContain("2 of 50")
    expect(markup).toContain('<form data-slot="host-list-form"')
  })

  test("a full list disables adding and says why", () => {
    const markup = html(<HostList label="Hosts" hosts={["example.com"]} maxHosts={1} onAdd={noop} />)
    expect(markup).toContain("The list is full. Remove a host first.")
    expect(markup.match(/ disabled=""/g)?.length).toBe(2)
  })

  test("empty and read-only", () => {
    const markup = html(<HostList label="Hosts" hosts={[]} />)
    expect(markup).toContain("No hosts allowed yet.")
    expect(markup).not.toContain("<form")
  })

  test("escapes hostile hosts", () => {
    const markup = html(<HostList label={hostile} hosts={[hostile]} onRemove={noop} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

describe("ActivityTable", () => {
  const entries: ActivityEntry[] = Array.from({ length: 30 }, (_, i) => ({
    id: `a${i}`,
    at: now - i * 60_000,
    agent: i === 0 ? hostile : "Built-in agent",
    device: "Daily phone",
    note: i === 0 ? hostile : "Opened the parcel list",
    action: "tap text=EX-2041",
  }))

  test("renders one page with the five columns", () => {
    const markup = html(
      <ActivityTable
        label="Activity"
        entries={entries}
        now={now}
        paging={{ page: 0, pageSize: 10, total: 30, onPageChange: noop }}
      />,
    )
    expect(markup).toContain('data-slot="activity-table"')
    expect(markup.match(/<th /g)?.length).toBe(5)
    expect(markup.match(/data-slot="data-table-row"/g)?.length).toBe(10)
    expect(markup).toContain("Today 12:30")
    expect(markup).toContain("1–10 of 30")
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })

  test("empty and loading", () => {
    const paging = { page: 0, pageSize: 10, total: 0, onPageChange: noop }
    expect(html(<ActivityTable label="A" entries={[]} now={now} paging={paging} />)).toContain("data-table-empty")
    expect(html(<ActivityTable label="A" entries={[]} now={now} paging={paging} loading />)).toContain(
      'aria-busy="true"',
    )
  })
})
