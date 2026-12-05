import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { DnsStats } from "./dns-stats"
import { ExitPicker } from "./exit-picker"
import type { RouteExit, RoutingRule } from "./routing"
import { RoutingRuleEditor } from "./routing-rule-editor"
import { VpnConnectionCard } from "./vpn-connection-card"
import { VpnImportOptions } from "./vpn-import-options"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>"

const exits: RouteExit[] = [
  { id: "direct", label: "Direct", tone: "ok" },
  { id: "home", label: "Home router", tone: "primary" },
  { id: "block", label: "Block", tone: "danger" },
]

const rule = (id: string, patch: Partial<RoutingRule> = {}): RoutingRule => ({
  id,
  enabled: true,
  conditions: [{ id: "c", label: "App", value: `App ${id}` }],
  exitId: "home",
  ...patch,
})

describe("VpnConnectionCard", () => {
  test.each([
    ["online", "ok", 'aria-checked="true"'],
    ["connecting", "busy", 'aria-checked="true"'],
    ["offline", "off", 'aria-checked="false"'],
    ["error", "error", 'aria-checked="false"'],
  ] as const)("%s shows a %s dot, the status text and the switch", (status, dot, checked) => {
    const markup = html(
      <VpnConnectionCard
        name="Home router"
        endpoint="vpn.example.test:51820"
        status={status}
        statusText={`State ${status}`}
        received="1.4 GB"
        sent="220 MB"
        handshake="14 s ago"
        onConnect={noop}
        onDisconnect={noop}
      />,
    )
    expect(markup).toContain('data-slot="vpn-connection-card"')
    expect(markup).toContain(`data-status="${dot}"`)
    expect(markup).toContain(`State ${status}`)
    expect(markup).toContain(checked)
    expect(markup).toContain('aria-label="Connect Home router"')
    expect(markup).toContain("tabular-nums")
  })

  test("an error wraps instead of truncating", () => {
    const long = "Handshake failed: ".concat("peer did not answer ".repeat(10))
    const markup = html(
      <VpnConnectionCard
        name="Home"
        endpoint="vpn.example.test"
        status="error"
        statusText={long}
        onConnect={noop}
        onDisconnect={noop}
      />,
    )
    expect(markup).toMatch(/data-slot="vpn-connection-status"[^>]*overflow-wrap:anywhere/)
    expect(markup).not.toMatch(/data-slot="vpn-connection-status"[^>]*truncate/)
  })

  test("caps routes and escapes hostile names", () => {
    const markup = html(
      <VpnConnectionCard
        name={hostile}
        endpoint={hostile}
        status="online"
        statusText="Connected"
        routes={["a", "b", "c", "d"]}
        maxRoutes={2}
        onConnect={noop}
        onDisconnect={noop}
        onRemove={noop}
      />,
    )
    expect(markup).not.toContain("<img")
    expect(markup).toContain("+2 more")
    expect(markup).toContain('data-slot="more-menu"')
  })
})

describe("VpnImportOptions", () => {
  test("renders one button per option", () => {
    const markup = html(
      <VpnImportOptions
        title="Add"
        options={[
          { id: "conf", title: "WireGuard config" },
          { id: "qr", title: "QR", disabled: true },
        ]}
        onImport={noop}
      />,
    )
    expect(markup.match(/data-slot="vpn-import-option"/g)?.length).toBe(2)
    expect(markup).toContain("disabled")
  })
})

describe("ExitPicker", () => {
  test("names the current exit and falls back for an unknown one", () => {
    expect(html(<ExitPicker label="Traffic goes" exits={exits} value="home" onValueChange={noop} />)).toContain(
      'aria-label="Traffic goes: Home router"',
    )
    expect(html(<ExitPicker label="Traffic goes" exits={exits} value="gone" onValueChange={noop} />)).toContain(
      ">gone<",
    )
  })
})

describe("RoutingRuleEditor", () => {
  test("numbers rules, disables the outer moves and ends with everything else", () => {
    const markup = html(
      <RoutingRuleEditor
        rules={[rule("a"), rule("b"), rule("c", { enabled: false })]}
        exits={exits}
        defaultExitId="direct"
        onRulesChange={noop}
        onDefaultExitChange={noop}
        onAdd={noop}
      />,
    )
    expect(markup.match(/data-slot="routing-rule"/g)?.length).toBe(3)
    expect(markup).toMatch(/aria-label="Move rule 1 up"[^>]*disabled=""|disabled=""[^>]*aria-label="Move rule 1 up"/)
    expect(markup).toMatch(
      /aria-label="Move rule 3 down"[^>]*disabled=""|disabled=""[^>]*aria-label="Move rule 3 down"/,
    )
    expect(markup).not.toMatch(/aria-label="Move rule 2 up"[^>]*disabled=""/)
    expect(markup).toContain('data-state="off"')
    expect(markup).toContain('data-slot="routing-rule-default"')
    expect(markup).toContain('aria-label="Everything else: Direct"')
    expect(markup).toContain("Add a rule")
    expect(markup).toMatch(/data-slot="routing-rule-editor-status" aria-live="polite"/)
    expect(markup).not.toContain('data-slot="routing-rule-more"')
  })

  test("shows validation messages and links them to the rule", () => {
    const markup = html(
      <RoutingRuleEditor
        rules={[rule("a")]}
        exits={exits}
        defaultExitId="direct"
        onRulesChange={noop}
        onDefaultExitChange={noop}
        errors={{ a: "Pick another exit" }}
        error="One rule is broken"
      />,
    )
    expect(markup).toContain('data-invalid="true"')
    expect(markup).toContain("Pick another exit")
    expect(markup).toContain('role="alert"')
    expect(markup).toContain('aria-invalid="true"')
    const id = /id="([^"]+)" data-slot="routing-rule-error"/.exec(markup)?.[1]
    expect(id).toBeDefined()
    expect(markup).toContain(`aria-describedby="${id}"`)
  })

  test("caps rules, disables add when full and escapes hostile values", () => {
    const markup = html(
      <RoutingRuleEditor
        rules={[rule("a", { conditions: [{ id: "c", label: "Domain", value: hostile }] }), rule("b"), rule("c")]}
        exits={exits}
        defaultExitId="direct"
        onRulesChange={noop}
        onDefaultExitChange={noop}
        onAdd={noop}
        limit={2}
      />,
    )
    expect(markup.match(/data-slot="routing-rule"/g)?.length).toBe(2)
    expect(markup).toContain('data-slot="routing-rule-more"')
    expect(markup).toContain("1 more rule not shown")
    expect(markup).not.toContain("<img")
    expect(markup).toMatch(/disabled=""[^>]*>.*Add a rule/)
  })

  test("is empty without rules", () => {
    const markup = html(
      <RoutingRuleEditor
        rules={[]}
        exits={exits}
        defaultExitId="block"
        onRulesChange={noop}
        onDefaultExitChange={noop}
      />,
    )
    expect(markup).toContain("No rules yet")
    expect(markup).toContain('aria-label="Everything else: Block"')
  })
})

describe("DnsStats", () => {
  const domains = Array.from({ length: 25 }, (_, index) => ({ domain: `host-${index}.example`, count: 100 - index }))

  test("shows totals, share, sparkline and one page of domains", () => {
    const markup = html(
      <DnsStats
        title="DNS today"
        total={12408}
        blocked={1932}
        averageMs={18}
        trend={[1, 2, 3]}
        resolverName="Quiet DNS"
        domains={domains}
        page={2}
        pageSize={10}
        onPageChange={noop}
      />,
    )
    expect(markup).toContain("12,408")
    expect(markup).toContain("blocked · 15.6%")
    expect(markup).toContain("18 ms")
    expect(markup).toContain('data-slot="sparkline"')
    expect(markup.match(/data-slot="dns-stats-domain"/g)?.length).toBe(10)
    expect(markup).toContain("host-10.example")
    expect(markup).toContain("11–20 of 25")
  })

  test("bounds the domain list and strips bidi controls", () => {
    const markup = html(
      <DnsStats
        title="DNS"
        total={1}
        blocked={0}
        resolverName="r"
        domains={[{ domain: "evil‮moc.example", count: 1, blocked: true }, ...domains]}
        maxDomains={5}
        page={1}
        pageSize={50}
        onPageChange={noop}
      />,
    )
    expect(markup.match(/data-slot="dns-stats-domain"/g)?.length).toBe(5)
    expect(markup).not.toContain("‮")
    expect(markup).toContain('data-blocked="true"')
    expect(markup).not.toContain('data-slot="dns-stats-pager"')
  })

  test.each([
    ["loading", 'aria-busy="true"'],
    ["error", 'data-slot="load-error"'],
  ] as const)("%s state", (state, marker) => {
    const markup = html(
      <DnsStats
        title="DNS"
        total={0}
        blocked={0}
        resolverName="r"
        domains={[]}
        page={1}
        onPageChange={noop}
        state={state}
      />,
    )
    expect(markup).toContain(marker)
  })

  test("empty list", () => {
    const markup = html(
      <DnsStats title="DNS" total={0} blocked={0} resolverName="r" domains={[]} page={1} onPageChange={noop} />,
    )
    expect(markup).toContain("No queries yet")
    expect(markup).toContain("blocked · 0%")
  })
})
