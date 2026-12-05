import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { formatGigabytes, ServerCard } from "./server-card"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>‮evil<script>x</script>"
const icon = <svg />

const base = {
  name: "lab.example.net",
  cpu: [10, 20, 30],
  cpuNow: 37,
  memory: { used: 21.8, total: 32 },
  disk: { used: 312, total: 512 },
}

describe("ServerCard", () => {
  test("shows CPU, the chart, memory and disk meters, status and uptime", () => {
    const markup = html(<ServerCard {...base} role="Primary" uptime="21 d" temperature="54 °C" />)
    expect(markup).toContain('data-slot="server-card"')
    expect(markup).toContain("37%")
    expect(markup).toContain('aria-label="CPU load on lab.example.net"')
    expect(markup).toContain('aria-label="Memory on lab.example.net"')
    expect(markup).toContain('aria-label="Disk on lab.example.net"')
    expect(markup).toContain('aria-valuetext="21.8 GB / 32 GB"')
    expect(markup).toContain('aria-label="Online"')
    expect(markup).toContain("up 21 d")
    expect(markup).toContain("Primary")
    expect(markup).not.toContain("cleanup-notice")
  })

  test("the disk meter turns to warn at three quarters", () => {
    const warn = html(<ServerCard {...base} disk={{ used: 201, total: 256 }} />)
    const ok = html(<ServerCard {...base} disk={{ used: 100, total: 256 }} />)
    expect(warn).toContain('data-tone="warn"')
    expect(ok).not.toContain('data-tone="warn"')
  })

  test("pills carry their names for screen readers", () => {
    const markup = html(<ServerCard {...base} pills={[{ id: "d", icon, label: "Devices", value: "2" }]} />)
    expect(markup).toContain('data-slot="server-card-pills"')
    expect(markup).toContain('<span class="sr-only">Devices: </span>')
  })

  test("a warning shows the cleanup notice", () => {
    const markup = html(<ServerCard {...base} warning="Disk 79% full" cleanupItems={[]} onCleanUp={noop} />)
    expect(markup).toContain('data-slot="cleanup-notice"')
    expect(markup).toContain("Disk 79% full")
  })

  test("a warning with nothing to do is a note, not a button", () => {
    const markup = html(<ServerCard {...base} warning="Disk 79% full" />)
    expect(markup).not.toContain('data-slot="cleanup-notice"')
    expect(markup).toContain('data-slot="callout"')
    expect(markup).toContain("Disk 79% full")
    expect(html(<ServerCard {...base} warning="Disk 79% full" onWarningClick={noop} />)).toContain(
      'data-slot="cleanup-notice"',
    )
  })

  test("status labels follow the status and can be replaced", () => {
    expect(html(<ServerCard {...base} status="off" />)).toContain('aria-label="Offline"')
    expect(html(<ServerCard {...base} status="off" statusLabels={{ off: "Stopped" }} />)).toContain(
      'aria-label="Stopped"',
    )
  })

  test("hostile names and out-of-range numbers stay safe", () => {
    const markup = html(
      <ServerCard
        {...base}
        name={hostile}
        role={hostile}
        warning={hostile}
        cpuNow={Number.NaN}
        memory={{ used: Infinity, total: 0 }}
        disk={{ used: -5, total: Number.NaN }}
      />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).toContain("0%")
  })
})

describe("formatGigabytes", () => {
  test.each([
    [32, "32 GB"],
    [21.84, "21.8 GB"],
    [-1, "0 GB"],
    [Number.NaN, "0 GB"],
  ])("%p is %p", (value, expected) => {
    expect(formatGigabytes(value)).toBe(expected)
  })
})
