import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  ActivityTable,
  activityTableLabels,
  HostList,
  hostListLabels,
  KindPicker,
  kindPickerLabels,
  RunStrip,
  runStripLabels,
  RunTimeline,
  runTimelineLabels,
  ScheduleCard,
  scheduleCardLabels,
  ScheduleEditor,
  scheduleEditorLabels,
  TaskKindTag,
  taskKindTagLabels,
  TaskRow,
  taskRowLabels,
  TaskStatusPill,
  taskStatusPillLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const now = Date.UTC(2026, 11, 4, 12, 30)

const consts: Record<string, unknown> = {
  activityTableLabels,
  hostListLabels,
  kindPickerLabels,
  runStripLabels,
  runTimelineLabels,
  scheduleCardLabels,
  scheduleEditorLabels,
  taskKindTagLabels,
  taskRowLabels,
  taskStatusPillLabels,
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype
}

function expectLabelValues(value: Record<string, unknown>) {
  for (const entry of Object.values(value)) {
    if (isPlainObject(entry)) expectLabelValues(entry)
    else if (Array.isArray(entry)) {
      expect(entry.length).toBeGreaterThan(0)
      for (const item of entry) expect(typeof item === "string" && item.trim() !== "").toBe(true)
    } else if (typeof entry === "string") expect(entry.trim()).not.toBe("")
    else expect(typeof entry).toBe("function")
  }
}

describe("tasks labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    const entry = { id: "a", at: now, agent: "Agent", device: "Phone", note: "Note", action: "tap" }
    const paging = { page: 0, pageSize: 10, total: 1, onPageChange: noop }
    const activity = html(<ActivityTable label="A" entries={[entry]} now={now} paging={paging} />)
    expect(activity).toContain(activityTableLabels.time)
    expect(activity).toContain(activityTableLabels.whenLabels.today)
    expect(html(<HostList label="Hosts" hosts={[]} />)).toContain(hostListLabels.empty)
    expect(html(<KindPicker aria-label="Kind" />)).toContain(kindPickerLabels.labels.agent)
    expect(html(<RunStrip label="Runs" runs={[{ id: "1", status: "done", label: "Run 1" }]} />)).toContain(
      runStripLabels.statusLabels.done.toLowerCase(),
    )
    expect(html(<RunTimeline steps={[{ id: "1", label: "Step", status: "done" }]} />)).toContain(
      runTimelineLabels.statusLabels.done,
    )
    expect(html(<ScheduleCard title="A" state="pending" onApprove={noop} />)).toContain(
      scheduleCardLabels.states.pending,
    )
    const editor = html(<ScheduleEditor now={now} defaultValue={{ kind: "weekly", days: [1], at: 540 }} />)
    expect(editor).toContain(scheduleEditorLabels.schedule)
    expect(editor).toContain(`>${scheduleEditorLabels.weekdayLabels[1]}<`)
    expect(html(<TaskKindTag kind="agent" />)).toContain(taskKindTagLabels.kindLabels.agent)
    expect(html(<TaskRow name="Task" kind="script" enabled={false} />)).toContain(taskRowLabels.offLabel)
    expect(html(<TaskStatusPill status="waiting" />)).toContain(taskStatusPillLabels.statusLabels.waiting)
  })
})
