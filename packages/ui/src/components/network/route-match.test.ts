import { describe, expect, test } from "bun:test"
import {
  checkRouteHost,
  conditionMatches,
  inIpRange,
  inTimeWindow,
  isLocalHost,
  matchRule,
  parseIpRange,
  parseTimeWindow,
  type RouteRequest,
} from "./route-match"
import type { RoutingCondition, RoutingConditionKind, RoutingRule } from "./routing"

const when = (kind: RoutingConditionKind | undefined, value: string): RoutingCondition => ({
  id: `${kind ?? "none"}-${value}`,
  kind,
  label: value,
  value,
})

const rules: RoutingRule[] = [
  { id: "r1", enabled: true, conditions: [when("app", "Bankly")], exitId: "direct" },
  { id: "r2", enabled: true, conditions: [when("net", "Local network")], exitId: "direct" },
  { id: "r3", enabled: true, conditions: [when("app", "Test Shop"), when("domain", "*.ads.example")], exitId: "block" },
  { id: "r4", enabled: true, conditions: [when("device", "Tablet")], exitId: "vpn-nl" },
  { id: "r5", enabled: true, conditions: [when("geo", "United States")], exitId: "vpn-us" },
  { id: "r6", enabled: true, conditions: [when("domain", "*.streambox.example")], exitId: "vpn-us" },
  { id: "r7", enabled: false, conditions: [when("device", "Daily"), when("time", "22:00–07:00")], exitId: "home" },
  { id: "r8", enabled: true, conditions: [when("device", "Daily"), when("time", "22:00-07:00")], exitId: "home2" },
  { id: "r9", enabled: true, conditions: [], exitId: "nothing" },
]

const request = (more: Partial<RouteRequest>): RouteRequest => ({
  device: "Phone",
  app: "Browser",
  host: "news.example.org",
  ...more,
})

describe("matchRule", () => {
  test.each([
    ["the first matching rule wins", { app: "Bankly", device: "Tablet" }, 0],
    ["a local address", { host: "192.168.1.20" }, 1],
    ["every condition of a rule must hold", { app: "Test Shop", host: "x.ads.example" }, 2],
    ["one condition is not enough", { app: "Test Shop", host: "shop.example" }, -1],
    ["a device", { device: "Tablet", host: "video.streambox.example" }, 3],
    ["a country only when given", { country: "united states" }, 4],
    ["no country, no geo match", {}, -1],
    ["a domain pattern", { host: "Video.StreamBox.Example." }, 5],
    ["the bare domain is not a subdomain", { host: "streambox.example" }, -1],
    ["disabled rules are skipped", { device: "Daily", minuteOfDay: 23 * 60 }, 7],
    ["outside the time window", { device: "Daily", minuteOfDay: 12 * 60 }, -1],
    ["no clock, no time match", { device: "Daily" }, -1],
    ["empty rules never match everything", {}, -1],
  ] as const)("%s", (_, more, index) => {
    expect(matchRule(rules, request(more))).toBe(index)
  })

  test("conditions without a kind never match", () => {
    expect(conditionMatches(when(undefined, "Browser"), request({}))).toBe(false)
    expect(matchRule([{ id: "x", enabled: true, conditions: [when(undefined, "x")], exitId: "e" }], request({}))).toBe(
      -1,
    )
  })

  test("local can be forced either way", () => {
    expect(conditionMatches(when("net", "Local"), request({ local: true }))).toBe(true)
    expect(conditionMatches(when("net", "Local"), request({ host: "10.0.0.1", local: false }))).toBe(false)
  })

  test.each([
    ["203.0.113.0/24", "203.0.113.5", true],
    ["203.0.113.0/24", "203.0.114.5", false],
    ["203.0.113.0/24", "10.0.0.5", false],
    ["203.0.113.7", "203.0.113.7", true],
    ["203.0.113.7", "203.0.113.8", false],
    ["0.0.0.0/0", "198.51.100.1", true],
    ["203.0.113.0/24", "::ffff:203.0.113.9", true],
    ["2001:db8::/32", "2001:db8:1::5", true],
    ["2001:db8::/32", "2001:db9::5", false],
    ["2001:db8::/32", "203.0.113.5", false],
    ["203.0.113.0/33", "203.0.113.5", false],
    ["203.0.113.0/24/1", "203.0.113.5", false],
    ["203.0.113.0/x", "203.0.113.5", false],
    ["not a range", "203.0.113.5", false],
    ["203.0.113.0/24", "shop.example", false],
  ] as const)("net %s against %s", (value, host, expected) => {
    expect(conditionMatches(when("net", value), request({ host }))).toBe(expected)
  })

  test("a range ignores the local override", () => {
    expect(conditionMatches(when("net", "203.0.113.0/24"), request({ host: "203.0.113.1", local: false }))).toBe(true)
    expect(conditionMatches(when("net", "203.0.113.0/24"), request({ host: "10.0.0.1", local: true }))).toBe(false)
  })

  test("range parsing is bounded", () => {
    expect(parseIpRange("1".repeat(100))).toBeNull()
    expect(parseIpRange("10.0.0.0/8")).toEqual({ bytes: [10, 0, 0, 0], prefix: 8 })
    const range = parseIpRange("fe80::/10")
    expect(range && inIpRange(range, "fe80::1")).toBe(true)
    expect(range && inIpRange(range, "fec0::1")).toBe(false)
  })

  test("hostile hosts and patterns never match and never throw", () => {
    const hostile = ["*.*.example", "<script>.example", "a".repeat(10_000), "‮elpmaxe.ads.x", "x.ads.example/../", ""]
    for (const host of hostile) {
      expect(matchRule(rules.slice(2, 3), request({ app: "Test Shop", host }))).toBe(-1)
      expect(conditionMatches(when("domain", host), request({ host: "x.ads.example" }))).toBe(false)
    }
  })

  test("is deterministic for equal input", () => {
    const input = request({ app: "Test Shop", host: "x.ads.example" })
    expect(matchRule(rules, input)).toBe(matchRule([...rules], { ...input }))
  })
})

describe("checkRouteHost", () => {
  test.each([
    ["video.streambox.example", "video.streambox.example"],
    ["  Video.Example.COM ", "video.example.com"],
    ["192.0.2.1", "192.0.2.1"],
    ["2001:db8::1", "2001:db8::1"],
    ["localhost", "localhost"],
  ])("%j is %j", (input, host) => {
    expect(checkRouteHost(input)).toEqual({ ok: true, host })
  })

  test.each([
    "",
    "https://example.com",
    "example.com/path",
    "example.com:443",
    "*.example.com",
    "x".repeat(600),
    "nodots",
  ])("%j is rejected", (input) => {
    expect(checkRouteHost(input).ok).toBe(false)
  })
})

describe("isLocalHost", () => {
  test.each([
    ["10.1.2.3", true],
    ["172.16.0.1", true],
    ["172.32.0.1", false],
    ["192.168.0.10", true],
    ["127.0.0.1", true],
    ["169.254.1.1", true],
    ["192.0.2.1", false],
    ["::1", true],
    ["fd12:3456::1", true],
    ["fe80::1", true],
    ["2001:db8::1", false],
    ["fc::1", false],
    ["fe8::1", false],
    ["fc00::1", true],
    ["febf::1", true],
    ["fec0::1", false],
    ["::ffff:10.0.0.1", true],
    ["::ffff:192.0.2.1", false],
    ["0:0:0:0:0:0:0:1", true],
    ["printer.local", true],
    ["localhost", true],
    ["example.com", false],
    ["10.example.com", false],
  ] as const)("%j is %j", (host, local) => {
    expect(isLocalHost(host)).toBe(local)
  })
})

describe("time windows", () => {
  test.each([
    ["22:00–07:00", { from: 1320, to: 420 }],
    ["9:30-17:00", { from: 570, to: 1020 }],
    ["00:00—24:00", { from: 0, to: 1440 }],
    ["10:00–10:00", null],
    ["25:00–07:00", null],
    ["10:60–11:00", null],
    ["ten–eleven", null],
    ["10:00–11:00–12:00", null],
    ["1".repeat(40), null],
  ] as const)("%j parses to %j", (value, window) => {
    expect(parseTimeWindow(value)).toEqual(window)
  })

  test("wraps past midnight and ends before the end minute", () => {
    expect(inTimeWindow("22:00–07:00", 23 * 60)).toBe(true)
    expect(inTimeWindow("22:00–07:00", 6 * 60 + 59)).toBe(true)
    expect(inTimeWindow("22:00–07:00", 7 * 60)).toBe(false)
    expect(inTimeWindow("09:00–17:00", 9 * 60)).toBe(true)
    expect(inTimeWindow("09:00–17:00", 17 * 60)).toBe(false)
    expect(inTimeWindow("09:00–17:00", 1440 + 10 * 60)).toBe(true)
    expect(inTimeWindow("09:00–17:00", Number.NaN)).toBe(false)
  })
})
