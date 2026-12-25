import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { BackupLegend, BackupStrip } from "./backup-strip"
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
