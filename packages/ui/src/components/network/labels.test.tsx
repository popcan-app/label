import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as barrel from "./index"
import {
  DnsStats,
  dnsStatsLabels,
  RouteTestForm,
  routeTestFormLabels,
  RoutingRuleEditor,
  routingRuleEditorLabels,
  VpnConnectionCard,
  vpnConnectionCardLabels,
} from "./index"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}

const consts: Record<string, unknown> = {
  dnsStatsLabels,
  routeTestFormLabels,
  routingRuleEditorLabels,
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
