import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { BackupDeviceRow } from "./backup-device-row"
import { BackupLegend, BackupStrip } from "./backup-strip"
import { BackupTable, type BackupEntry } from "./backup-table"
import { KpiTile, Sparkline } from "./kpi-tile"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)><script>alert(1)</script>"
const bidi = "‮evil‬\u0007"

function expectEscaped(markup: string) {
  expect(markup).not.toContain("<img")
  expect(markup).not.toContain("<script")
  expect(markup).toContain("&lt;img")
}

const today = 20_000

describe("BackupStrip", () => {
  test("renders one labelled button per day with state and today mark", () => {
    const markup = html(
      <BackupStrip
        label="Last 30 days"
        today={today}
        attempts={[
          { day: today, status: "running" },
          { day: today - 1, status: "ok" },
          { day: today - 2, status: "failed" },
        ]}
        onDayClick={noop}
      />,
    )
    expect(markup).toContain('data-slot="backup-strip" role="group" aria-label="Last 30 days"')
    expect(markup.match(/data-slot="backup-strip-day"/g)).toHaveLength(30)
    expect(markup.match(/<button type="button"/g)).toHaveLength(30)
    expect(markup).toContain('aria-label="Today: running"')
    expect(markup).toContain('aria-label="Yesterday: backed up"')
    expect(markup).toContain('aria-label="2 days ago: failed"')
    expect(markup).toContain('aria-label="29 days ago: no backup"')
    expect(markup.match(/data-state="missing"/g)).toHaveLength(27)
    expect(markup.match(/data-slot="backup-strip-today"/g)).toHaveLength(1)
    expect(markup).not.toContain('aria-pressed="')
  })

  test("marks the selected day and disables every day", () => {
    const markup = html(
      <BackupStrip label="Days" today={today} attempts={[]} days={3} selectedDay={today - 1} disabled />,
    )
    expect(markup.match(/aria-pressed="true"/g)).toHaveLength(1)
    expect(markup.match(/aria-pressed="false"/g)).toHaveLength(2)
    expect(markup.match(/disabled=""/g)).toHaveLength(3)
  })

  test("keeps its grid columns when a style is passed", () => {
    const markup = html(<BackupStrip label="Days" today={today} attempts={[]} days={7} style={{ gap: 2 }} />)
    expect(markup).toContain("grid-template-columns:repeat(7, minmax(0, 1fr));gap:2px")
  })

  test("escapes hostile labels", () => {
    const markup = html(
      <BackupStrip label={hostile} today={today} attempts={[]} days={1} dayLabel={() => hostile + bidi} />,
    )
    expectEscaped(markup)
  })

  test("without a click handler it is one labelled image with no buttons", () => {
    const markup = html(
      <BackupStrip
        label="Phone"
        today={today}
        days={3}
        attempts={[
          { day: today, status: "ok", weekly: true },
          { day: today - 1, status: "failed" },
        ]}
      />,
    )
    expect(markup).toContain('role="img" aria-label="Phone: 1 backed up, 1 failed, 1 no backup"')
    expect(markup).not.toContain("<button")
    expect(markup).toContain('data-weekly="true"')
    expect(markup).toContain('title="Today: weekly backup"')
  })

  test("legend names every state in text", () => {
    const markup = html(<BackupLegend labels={{ missing: hostile }} />)
    expect(markup).toContain("Backed up")
    expect(markup).toContain("Failed")
    expect(markup).toContain("Running")
    expectEscaped(markup)
  })
})

describe("BackupDeviceRow", () => {
  test("is one pressed button holding a static strip", () => {
    const markup = html(
      <BackupDeviceRow name="Phone" count="6 backups" attempts={[]} today={today} selected onSelect={noop} />,
    )
    expect(markup).toContain('data-slot="backup-device-row" aria-pressed="true"')
    expect(markup.match(/<button/g)).toHaveLength(1)
    expect(markup).toContain('aria-label="Phone, last 30 days: 30 no backup"')
    expect(markup).toContain(">6 backups<")
  })

  test("escapes hostile names", () => {
    expectEscaped(html(<BackupDeviceRow name={hostile + bidi} count="1" attempts={[]} today={today} />))
  })
})

describe("KpiTile", () => {
  test("shows label, value, delta direction in text and a labelled sparkline", () => {
    const markup = html(
      <KpiTile
        label="Stored"
        value="48.2 GB"
        hint="this week"
        delta={{ value: "+1.2 GB", direction: "up", tone: "warn" }}
        trend={[1, 2, 3]}
        trendLabel="Rising"
      />,
    )
    expect(markup).toContain('data-slot="kpi-tile" aria-label="Stored"')
    expect(markup).toContain('data-direction="up"')
    expect(markup).toContain('<span class="sr-only">Up</span>')
    expect(markup).toContain('role="img" aria-label="Rising"')
    expect(markup).toContain("this week")
  })

  test.each([
    [[], false],
    [[5], false],
    [[Number.NaN, Number.NaN], false],
    [[2, 2, 2], true],
  ])("trend %j renders a sparkline: %p", (trend, shown) => {
    const markup = html(<KpiTile label="X" value="1" trend={trend} />)
    expect(markup.includes('data-slot="sparkline"')).toBe(shown)
  })

  test("decorative sparkline is hidden and the delta text can be replaced", () => {
    const decorative = html(<Sparkline values={[1, 3]} />)
    expect(decorative).toMatch(/data-slot="sparkline"[^>]*aria-hidden="true"/)
    expect(decorative).not.toContain('role="img"')
    const markup = html(<KpiTile label="X" value="1" delta={{ value: "0", direction: "flat", text: "Steady" }} />)
    expect(markup).toContain('<span class="sr-only">Steady</span>')
  })

  test("the last point is a round dot placed in percent, not a stretched circle", () => {
    const markup = html(<Sparkline values={[0, 10]} label="Up" />)
    expect(markup).not.toContain("<circle")
    expect(markup).toContain('data-slot="sparkline-dot"')
    expect(markup).toMatch(/left:100%;top:9\.375%/)
  })

  test("a text value gets a title for truncation", () => {
    expect(html(<KpiTile label="X" value="48.2 GB" />)).toContain('title="48.2 GB"')
  })

  test("loading hides the value", () => {
    const markup = html(<KpiTile label="X" value="secret-value" loading trend={[1, 2]} />)
    expect(markup).toContain('aria-busy="true"')
    expect(markup).toContain('data-slot="kpi-tile-skeleton"')
    expect(markup).not.toContain("secret-value")
    expect(markup).not.toContain("sparkline")
  })

  test("escapes hostile text", () => {
    const markup = html(
      <KpiTile label={hostile} value={hostile} hint={bidi} delta={{ value: hostile, direction: "down" }} />,
    )
    expectEscaped(markup)
  })
})

describe("BackupTable", () => {
  const now = Date.UTC(2026, 11, 4, 14, 30)
  const rows: BackupEntry[] = [
    {
      id: "a",
      device: "Phone",
      name: "Daily",
      takenAt: Date.UTC(2026, 11, 4, 4, 0),
      size: 432_013_312,
      kind: "scheduled",
    },
    {
      id: "b",
      device: "Tablet",
      takenAt: Date.UTC(2026, 10, 28, 17, 2),
      size: 3_328_599_654,
      kind: "manual",
      pinned: true,
    },
  ]

  test("renders columns, formatted cells and actions", () => {
    const markup = html(<BackupTable backups={rows} now={now} onRestore={noop} onDownload={noop} onDelete={noop} />)
    expect(markup).toContain('data-slot="backup-table"')
    expect(markup).toContain('aria-label="Backups"')
    for (const header of ["Device", "Taken", "Size", "Kind", "Actions"]) expect(markup).toContain(`>${header}<`)
    expect(markup).toContain("Today 04:00")
    expect(markup).toContain("Nov 28, 17:02")
    expect(markup).toContain("412 MB")
    expect(markup).toContain("3.1 GB")
    expect(markup).toContain("Scheduled")
    expect(markup.match(/aria-label="Restore"/g)).toHaveLength(2)
    expect(markup.match(/aria-label="Download"/g)).toHaveLength(2)
    expect(markup.match(/aria-label="Delete"/g)).toHaveLength(2)
    expect(markup).toContain('title="Unpin it first"')
    expect(markup).toContain("Pinned, never deleted")
  })

  test("pin toggles say what they do and pinned rows show the mark first", () => {
    const markup = html(<BackupTable backups={rows} now={now} onPin={noop} />)
    expect(markup.match(/aria-label="Pin"/g)).toHaveLength(1)
    expect(markup.match(/aria-label="Unpin"/g)).toHaveLength(1)
    expect(markup.indexOf("backup-table-pinned")).toBeLessThan(markup.indexOf(">Tablet<"))
  })

  test("omits actions without callbacks", () => {
    const markup = html(<BackupTable backups={rows} now={now} />)
    expect(markup).not.toContain('aria-label="Restore"')
    expect(markup).not.toContain('aria-label="Download"')
  })

  test("a restoring row shows progress and blocks other restores", () => {
    const markup = html(
      <BackupTable backups={rows} now={now} restoring={{ id: "a", progress: 46.4 }} onRestore={noop} onDelete={noop} />,
    )
    expect(markup).toContain('data-slot="backup-table-restoring"')
    expect(markup).toContain('role="progressbar"')
    expect(markup).toContain('aria-valuenow="46"')
    expect(markup).toContain('aria-live="polite" class="min-w-8')
    expect(markup).toContain(">46%<")
    expect(markup.match(/aria-label="Restore"/g)).toHaveLength(1)
    expect(markup).toMatch(/aria-label="Restore"[^>]*disabled=""|disabled=""[^>]*aria-label="Restore"/)
  })

  test("indeterminate restore says so in text", () => {
    const markup = html(<BackupTable backups={rows} now={now} restoring={{ id: "a", progress: Number.NaN }} />)
    expect(markup).toContain('data-state="indeterminate"')
    expect(markup).toContain(">Restoring<")
  })

  test("deleting row shows the confirm busy", () => {
    const markup = html(<BackupTable backups={rows} now={now} deletingId="a" onDelete={noop} />)
    expect(markup).toContain('data-slot="inline-confirm" data-state="open"')
    expect(markup).toContain('aria-busy="true"')
  })

  test("empty, loading and paging states", () => {
    expect(html(<BackupTable backups={[]} now={now} />)).toContain("No backups yet")
    expect(html(<BackupTable backups={[]} now={now} loading />)).toContain('aria-busy="true"')
    const paged = html(
      <BackupTable backups={rows} now={now} paging={{ page: 2, pageSize: 2, total: 5, onPageChange: noop }} />,
    )
    expect(paged).toContain("3–4 of 5")
  })

  test("escapes hostile device text and keeps it direction-neutral", () => {
    const markup = html(
      <BackupTable
        backups={[
          { id: hostile, device: hostile + bidi, name: hostile, takenAt: Number.NaN, size: -1, kind: "manual" },
        ]}
        now={now}
        onDelete={noop}
      />,
    )
    expectEscaped(markup)
    expect(markup).toContain('dir="auto"')
    expect(markup).toContain("—")
  })
})
