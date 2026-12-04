import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { BlockRuleList } from "./block-rule-list"
import { CaptureWindow } from "./capture-window"
import { DnsRuleList } from "./dns-rule-list"
import { FlowDetail } from "./flow-detail"
import { NetworkModeCard } from "./network-mode-card"
import { emptyTrafficFilter, type TrafficFlow } from "./traffic"
import { TrafficList } from "./traffic-list"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>"

const flowAt = (index: number, patch: Partial<TrafficFlow> = {}): TrafficFlow => ({
  id: `f${index}`,
  method: "GET",
  host: "api.example.com",
  path: `/items/${index}`,
  status: 200,
  size: 1536,
  durationMs: 120,
  startedAt: Date.UTC(2026, 11, 4, 14, 21, 7),
  ...patch,
})

describe("NetworkModeCard", () => {
  test("is a labelled radio group with the chosen mode checked", () => {
    const markup = html(<NetworkModeCard title="How traffic leaves" value="vpn" onValueChange={noop} />)
    expect(markup).toContain('data-slot="network-mode-card"')
    expect(markup).toContain('role="radiogroup"')
    expect(markup.match(/role="radio"/g)?.length).toBe(3)
    expect(markup).toMatch(/aria-checked="true"[^>]*data-mode="vpn"|data-mode="vpn"[^>]*aria-checked="true"/)
    expect(markup).toContain("No traffic leaves the device")
  })

  test("marks the pending mode busy and disables modes", () => {
    const markup = html(
      <NetworkModeCard title="Mode" value="direct" onValueChange={noop} pending="offline" disabledModes={["vpn"]} />,
    )
    expect(markup).toContain('aria-busy="true"')
    expect(markup).toContain('data-pending="true"')
    expect(markup).toMatch(/data-mode="vpn"[^>]*disabled=""|disabled=""[^>]*data-mode="vpn"/)
  })
})

describe("TrafficList", () => {
  const flows = [
    flowAt(1),
    flowAt(2, { method: "POST", status: 404 }),
    flowAt(3, { status: 503 }),
    flowAt(4, { status: null }),
    flowAt(5, { status: null, failed: true }),
  ]

  test("renders rows with status text and a tone class", () => {
    const markup = html(<TrafficList flows={flows} page={1} onPageChange={noop} selectedId="f2" />)
    expect(markup.match(/data-slot="traffic-list-row"/g)?.length).toBe(5)
    expect(markup.match(/aria-current="true"/g)?.length).toBe(1)
    expect(markup).toContain('data-status="client"')
    expect(markup).toMatch(/text-danger[^"]*">503</)
    expect(markup).toContain(">Waiting<")
    expect(markup).toContain(">Failed<")
    expect(markup).toContain("1.5 KB")
    expect(markup).toContain("120 ms")
    expect(markup).toContain("14:21:07")
    expect(markup).toContain("1–5 of 5")
  })

  test("pages the filtered rows", () => {
    const many = Array.from({ length: 120 }, (_, index) => flowAt(index))
    const markup = html(<TrafficList flows={many} page={2} pageSize={50} onPageChange={noop} />)
    expect(markup.match(/data-slot="traffic-list-row"/g)?.length).toBe(50)
    expect(markup).toContain("51–100 of 120")
    expect(markup).not.toContain('aria-label="Previous page" disabled')
  })

  test("shows filter chips with pressed state and a no-match state", () => {
    const markup = html(
      <TrafficList
        flows={flows}
        filter={{ ...emptyTrafficFilter, methods: ["DELETE"] }}
        onFilterChange={noop}
        page={1}
        onPageChange={noop}
      />,
    )
    expect(markup).toContain('aria-pressed="true"')
    expect(markup).toContain('role="group" aria-label="Method"')
    expect(markup).toContain("No requests match the filters")
    expect(markup).toContain("Clear filters")
    expect(markup).not.toContain('data-slot="traffic-list-row"')
  })

  test("one branch per state", () => {
    const empty = html(<TrafficList flows={[]} page={1} onPageChange={noop} />)
    expect(empty).toContain("No requests yet")
    const loading = html(<TrafficList flows={[]} loading page={1} onPageChange={noop} />)
    expect(loading).toContain('data-slot="traffic-list-loading"')
    expect(loading).not.toContain("No requests yet")
    const failed = html(<TrafficList flows={flows} error="Proxy is down" page={1} onPageChange={noop} />)
    expect(failed).toContain('role="alert"')
    expect(failed).not.toContain('data-slot="traffic-list-row"')
  })

  test("hostile hosts and paths are escaped and bidi controls neutralised", () => {
    const markup = html(
      <TrafficList
        flows={[flowAt(1, { host: hostile, path: "/‮txt.exe", method: "<script>" })]}
        page={1}
        onPageChange={noop}
      />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).not.toContain("‮")
  })

  test("hostile methods are escaped and bidi controls neutralised", () => {
    const markup = html(<TrafficList flows={[flowAt(1, { method: "G\u202eTEG" })]} page={1} onPageChange={noop} />)
    expect(markup).not.toContain("\u202e")
    expect(markup).toContain("G\ufffdTEG")
  })
})

describe("FlowDetail", () => {
  const request = {
    headers: [
      { name: "Authorization", value: "Bearer secret-value" },
      { name: "Accept", value: "application/json" },
    ],
    body: null,
  }

  test("renders tabs, headers with secrets hidden and a text body", () => {
    const markup = html(
      <FlowDetail
        method="POST"
        host="api.example.com"
        path="/v1/items"
        status={201}
        durationMs={84}
        request={request}
        response={{ headers: [], body: '{"id":1}' }}
        defaultTab="request"
      />,
    )
    expect(markup).toContain('data-slot="flow-detail"')
    expect(markup.match(/role="tab"/g)?.length).toBe(2)
    expect(markup).toContain("api.example.com/v1/items")
    expect(markup).toContain(">201<")
    expect(markup).not.toContain("secret-value")
    expect(markup).toContain('data-slot="flow-detail-no-body"')
  })

  test("caps the body, shows binary placeholders and pending responses", () => {
    const long = html(
      <FlowDetail
        method="GET"
        host="example.com"
        path="/"
        status={200}
        request={request}
        response={{ headers: [], body: "y".repeat(500) }}
        maxPreviewChars={100}
      />,
    )
    expect(long).toContain("Showing the first 100 of 500 characters")
    expect(long).not.toContain("y".repeat(101))
    const binary = html(
      <FlowDetail
        method="GET"
        host="example.com"
        path="/logo.png"
        status={200}
        request={request}
        response={{ headers: [], body: "\u0089PNG\u0000", bodySize: 20_480 }}
      />,
    )
    expect(binary).toContain("Binary body · 20 KB")
    expect(binary).not.toContain('data-slot="flow-detail-body"')
    const typed = html(
      <FlowDetail
        method="GET"
        host="example.com"
        path="/photo.jpg"
        status={200}
        request={request}
        response={{ headers: [], body: "plain looking text", contentType: "image/jpeg", bodySize: 2048 }}
      />,
    )
    expect(typed).toContain("Binary body · 2 KB")
    expect(typed).not.toContain("plain looking text")
    const pending = html(
      <FlowDetail method="GET" host="example.com" path="/" status={null} request={request} response={null} />,
    )
    expect(pending).toContain("No response yet")
    expect(pending).toContain(">Waiting<")
  })

  test("hostile bodies render as text", () => {
    const markup = html(
      <FlowDetail
        method="GET"
        host={hostile}
        path="/"
        status={200}
        request={request}
        response={{ headers: [{ name: hostile, value: hostile }], body: `<script>alert(1)</script>${hostile}` }}
      />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
    expect(markup).toContain("&lt;script&gt;")
    expect(markup).toMatch(
      /data-slot="flow-detail-body"[^>]*tabindex="0"|tabindex="0"[^>]*data-slot="flow-detail-body"/,
    )
  })
})

describe("Rule lists", () => {
  test("DNS rules list entries with labelled remove buttons and a form", () => {
    const markup = html(
      <DnsRuleList rules={[{ id: "1", pattern: "*.ads.example", address: "0.0.0.0" }]} onAdd={noop} onRemove={noop} />,
    )
    expect(markup).toContain('<ul aria-label="DNS rules"')
    expect(markup).toContain('aria-label="Remove *.ads.example"')
    expect(markup).toContain('data-slot="dns-rule-form"')
    expect(markup.match(/<label/g)?.length).toBe(2)
  })

  test("caps rendering and disables adding when full", () => {
    const rules = Array.from({ length: 5 }, (_, index) => ({ id: String(index), pattern: `d${index}.example` }))
    const markup = html(<BlockRuleList rules={rules} onAdd={noop} onRemove={noop} maxItems={3} limit={5} />)
    expect(markup.match(/data-slot="block-rule"/g)?.length).toBe(3)
    expect(markup).toContain("2 more domains")
    expect(markup).toContain("The list is full")
    expect(markup).toContain('type="submit" disabled=""')
  })

  test("empty lists and hostile patterns", () => {
    expect(html(<BlockRuleList rules={[]} onAdd={noop} onRemove={noop} />)).toContain("Nothing is blocked")
    expect(html(<DnsRuleList rules={[]} onAdd={noop} onRemove={noop} />)).toContain("No DNS rules")
    const markup = html(
      <BlockRuleList rules={[{ id: "1", pattern: hostile, hits: 1234 }]} onAdd={noop} onRemove={noop} />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).toContain("1,234 blocked")
  })
})

describe("CaptureWindow", () => {
  test("idle shows start with the disabled reason linked", () => {
    const markup = html(
      <CaptureWindow
        capturing={false}
        elapsedMs={0}
        onStart={noop}
        onStop={noop}
        disabled
        disabledReason="Turn on the proxy first"
      />,
    )
    expect(markup).toContain('data-state="idle"')
    expect(markup).toContain("Start capture")
    expect(markup).toContain("Not capturing")
    const reason = markup.match(/id="([^"]+)" data-slot="capture-window-reason"/)?.[1]
    expect(reason).toBeTruthy()
    expect(markup).toContain(`aria-describedby="${reason}"`)
  })

  test("capturing shows stop, elapsed text, count and a limit meter", () => {
    const markup = html(
      <CaptureWindow
        capturing
        elapsedMs={65_000}
        maxMs={600_000}
        count={1234}
        onStart={noop}
        onStop={noop}
        onClear={noop}
      />,
    )
    expect(markup).toContain('data-state="capturing"')
    expect(markup).toContain("Stop capture")
    expect(markup).toContain(">1:05<")
    expect(markup).toContain("1,234 requests")
    expect(markup).toContain('role="meter"')
    expect(markup).toContain('aria-valuetext="1:05 of 10:00"')
    expect(markup).toContain('role="status"')
  })

  test("errors are announced", () => {
    const markup = html(<CaptureWindow capturing={false} elapsedMs={0} onStart={noop} onStop={noop} error={hostile} />)
    expect(markup).toContain('role="alert"')
    expect(markup).not.toContain("<img")
  })
})
