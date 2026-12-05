import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  BlockRuleList,
  blockRuleListLabels,
  CaptureWindow,
  captureWindowLabels,
  DnsRuleList,
  dnsRuleListLabels,
  DnsStats,
  dnsStatsLabels,
  FlowDetail,
  flowDetailLabels,
  NetworkModeCard,
  networkModeCardLabels,
  RouteTestForm,
  routeTestFormLabels,
  RoutingRuleEditor,
  routingRuleEditorLabels,
  TrafficList,
  trafficListLabels,
  VpnConnectionCard,
  vpnConnectionCardLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  blockRuleListLabels,
  captureWindowLabels,
  dnsRuleListLabels,
  dnsStatsLabels,
  flowDetailLabels,
  networkModeCardLabels,
  routeTestFormLabels,
  routingRuleEditorLabels,
  trafficListLabels,
  vpnConnectionCardLabels,
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && Object.getPrototypeOf(value) === Object.prototype
}

function expectLabelValues(value: Record<string, unknown>) {
  for (const entry of Object.values(value)) {
    if (isPlainObject(entry)) expectLabelValues(entry)
    else if (typeof entry === "string") expect(entry.trim()).not.toBe("")
    else expect(typeof entry).toBe("function")
  }
}

describe("network labels", () => {
  test("every labels const is listed", () => {
    const exported = Object.keys(barrel).filter((key) => key.endsWith("Labels") && /^[a-z]/.test(key))
    expect(exported.toSorted()).toEqual(Object.keys(consts).toSorted())
  })

  test.each(Object.entries(consts))("%s holds non-empty strings and functions", (_, value) => {
    expect(isPlainObject(value)).toBe(true)
    if (isPlainObject(value)) expectLabelValues(value)
  })

  test("components render their defaults from the consts", () => {
    expect(html(<BlockRuleList rules={[]} onAdd={noop} onRemove={noop} />)).toContain(blockRuleListLabels.add)
    expect(html(<CaptureWindow capturing={false} elapsedMs={0} onStart={noop} onStop={noop} />)).toContain(
      captureWindowLabels.start,
    )
    expect(html(<DnsRuleList rules={[]} onAdd={noop} onRemove={noop} />)).toContain(dnsRuleListLabels.address)
    expect(
      html(
        <DnsStats
          title="DNS"
          total={10}
          blocked={2}
          resolverName="Resolver"
          domains={[]}
          page={1}
          onPageChange={noop}
        />,
      ),
    ).toContain(dnsStatsLabels.queries)
    expect(
      html(<FlowDetail method="GET" host="example.com" path="/" status={200} request={{ headers: [] }} />),
    ).toContain(flowDetailLabels.request)
    expect(html(<NetworkModeCard title="Network" value="direct" onValueChange={noop} />)).toContain(
      networkModeCardLabels.direct.label,
    )
    expect(
      html(
        <RoutingRuleEditor
          rules={[]}
          exits={[{ id: "direct", label: "Direct" }]}
          defaultExitId="direct"
          onRulesChange={noop}
          onDefaultExitChange={noop}
        />,
      ),
    ).toContain(routingRuleEditorLabels.title)
    const routeTest = html(
      <RouteTestForm
        devices={[{ value: "phone", label: "Phone" }]}
        apps={[{ value: "app", label: "App" }]}
        onTest={noop}
        result={{ rule: 2, exit: "Direct" }}
      />,
    )
    expect(routeTest).toContain(routeTestFormLabels.title)
    expect(routeTest).toContain(routeTestFormLabels.rule(2))
    expect(
      html(<RouteTestForm devices={[]} apps={[]} onTest={noop} result={{ rule: null, exit: "Direct" }} />),
    ).toContain(routeTestFormLabels.fallback)
    expect(html(<TrafficList flows={[]} page={1} onPageChange={noop} />)).toContain(trafficListLabels.emptyTitle)
    expect(
      html(
        <VpnConnectionCard
          name="Office"
          endpoint="vpn.example.com:51820"
          status="online"
          statusText="Connected"
          onConnect={noop}
          onDisconnect={noop}
        />,
      ),
    ).toContain(vpnConnectionCardLabels.endpoint)
  })
})
