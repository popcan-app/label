import { describe, expect, test } from "bun:test"
import { formatBytes } from "../data-display/files"
import {
  emptyTrafficFilter,
  filterFlows,
  formatCaptureElapsed,
  formatFlowDuration,
  formatFlowTime,
  httpStatusClassOf,
  isBinaryContentType,
  isFilterActive,
  looksBinaryBody,
  previewFlowBody,
  sanitizeFlowText,
  toggleFilterValue,
  type TrafficFlow,
} from "./traffic"

const flow = (id: string, method: string, host: string, status: number | null, failed?: boolean): TrafficFlow => ({
  id,
  method,
  host,
  path: "/",
  status,
  failed,
  size: 100,
  durationMs: 10,
  startedAt: 0,
})

const flows = [
  flow("1", "GET", "api.example.com", 200),
  flow("2", "POST", "API.example.com", 201),
  flow("3", "GET", "cdn.example.net", 304),
  flow("4", "DELETE", "api.example.org", 404),
  flow("5", "GET", "api.example.com", 503),
  flow("6", "GET", "slow.example.test", null),
  flow("7", "PUT", "down.example.test", null, true),
]

describe("httpStatusClassOf", () => {
  test.each([
    [100, false, "info"],
    [200, false, "success"],
    [299, false, "success"],
    [301, false, "redirect"],
    [404, false, "client"],
    [599, false, "server"],
    [null, false, "pending"],
    [Number.NaN, false, "pending"],
    [200, true, "failed"],
    [0, false, "failed"],
    [-1, false, "failed"],
    [700, false, "failed"],
    [Number.POSITIVE_INFINITY, false, "pending"],
  ] as const)("%p failed=%p → %p", (status, failed, expected) => {
    expect(httpStatusClassOf(status, failed)).toBe(expected)
  })
})

const ids = (list: TrafficFlow[]) => list.map((entry) => entry.id).join(",")

describe("filterFlows", () => {
  test("an empty filter keeps everything in order", () => {
    expect(ids(filterFlows(flows, emptyTrafficFilter))).toBe("1,2,3,4,5,6,7")
    expect(isFilterActive(emptyTrafficFilter)).toBe(false)
    expect(isFilterActive({ ...emptyTrafficFilter, host: "   " })).toBe(false)
  })

  test("methods, statuses and host combine", () => {
    expect(ids(filterFlows(flows, { ...emptyTrafficFilter, methods: ["get"] }))).toBe("1,3,5,6")
    expect(ids(filterFlows(flows, { ...emptyTrafficFilter, statuses: ["client", "server"] }))).toBe("4,5")
    expect(ids(filterFlows(flows, { ...emptyTrafficFilter, statuses: ["failed", "pending"] }))).toBe("6,7")
    expect(ids(filterFlows(flows, { ...emptyTrafficFilter, host: " API.EXAMPLE " }))).toBe("1,2,4,5")
    expect(ids(filterFlows(flows, { methods: ["GET"], statuses: ["success"], host: "api" }))).toBe("1")
  })

  test("hostile queries are matched literally", () => {
    expect(filterFlows(flows, { ...emptyTrafficFilter, host: ".*" })).toHaveLength(0)
    expect(filterFlows(flows, { ...emptyTrafficFilter, host: "(a+)+$" })).toHaveLength(0)
    expect(filterFlows(flows, { ...emptyTrafficFilter, host: "x".repeat(100_000) })).toHaveLength(0)
  })

  test("toggleFilterValue adds and removes", () => {
    expect(toggleFilterValue(["GET"], "POST")).toEqual(["GET", "POST"])
    expect(toggleFilterValue(["GET", "POST"], "GET")).toEqual(["POST"])
  })
})

describe("formatting", () => {
  test.each([
    [null, "—"],
    [Number.NaN, "—"],
    [-5, "—"],
    [0, "<1 ms"],
    [0.4, "<1 ms"],
    [12.4, "12 ms"],
    [999.4, "999 ms"],
    [999.7, "1 s"],
    [1000, "1 s"],
    [9_970, "10 s"],
    [59_700, "1 min"],
    [1250, "1.3 s"],
    [12_400, "12 s"],
    [60_000, "1 min"],
    [125_000, "2 min 5 s"],
    [3_600_000, "1 h"],
    [5_400_000, "1 h 30 min"],
    [Number.POSITIVE_INFINITY, "—"],
  ])("duration %p → %p", (ms, expected) => {
    expect(formatFlowDuration(ms)).toBe(expected)
  })

  test.each([
    [0, 0, "00:00:00"],
    [Date.UTC(2026, 11, 4, 14, 21, 7), 0, "14:21:07"],
    [Date.UTC(2026, 11, 4, 23, 30, 0), 60, "00:30:00"],
    [Date.UTC(2026, 11, 4, 0, 30, 0), -60, "23:30:00"],
    [-1000, 0, "23:59:59"],
    [Number.NaN, 0, "—"],
    [0, Number.NaN, "00:00:00"],
  ])("time %p offset %p → %p", (ms, offset, expected) => {
    expect(formatFlowTime(ms, offset)).toBe(expected)
  })

  test.each([
    [0, "0:00"],
    [5_999, "0:05"],
    [62_000, "1:02"],
    [3_723_000, "1:02:03"],
    [-1, "0:00"],
    [Number.NaN, "0:00"],
  ])("elapsed %p → %p", (ms, expected) => {
    expect(formatCaptureElapsed(ms)).toBe(expected)
  })

  test.each([
    [0, "0 B"],
    [1023, "1023 B"],
    [1536, "1.5 KB"],
    [10 * 1024 * 1024, "10 MB"],
    [-1, "—"],
    [Number.NaN, "—"],
  ])("size %p → %p", (bytes, expected) => {
    expect(formatBytes(bytes)).toBe(expected)
  })
})

describe("isBinaryContentType", () => {
  test.each([
    ["image/png", true],
    ["IMAGE/PNG; charset=binary", true],
    ["application/octet-stream", true],
    ["font/woff2", true],
    ["image/svg+xml", false],
    ["application/json; charset=utf-8", false],
    ["application/ld+json", false],
    ["text/html", false],
    ["", false],
    [null, false],
    [undefined, false],
    [`image/${"x".repeat(1000)}`, false],
    ["\u202eimage/png", false],
    ["<img src=x>", false],
  ])("%p → %p", (type, expected) => {
    expect(isBinaryContentType(type)).toBe(expected)
  })
})

describe("body preview", () => {
  test("empty, binary and text bodies", () => {
    expect(previewFlowBody(null, 10).kind).toBe("empty")
    expect(previewFlowBody("", 10).kind).toBe("empty")
    expect(previewFlowBody("hello", 10, true).kind).toBe("binary")
    expect(previewFlowBody("PNG\u0000\u0001", 10).kind).toBe("binary")
    expect(previewFlowBody('{"ok":true}\n', 100)).toEqual({
      kind: "text",
      text: '{"ok":true}\n',
      shown: 12,
      total: 12,
      truncated: false,
    })
  })

  test("caps the preview and never splits a surrogate pair", () => {
    const preview = previewFlowBody("x".repeat(1000), 100)
    expect(preview.text).toHaveLength(100)
    expect(preview.truncated).toBe(true)
    expect(preview.total).toBe(1000)
    const emoji = previewFlowBody("ab😀cd", 3)
    expect(emoji.text).toBe("ab")
    expect(previewFlowBody("abc", Number.NaN).shown).toBe(0)
    expect(previewFlowBody("abc", -5).truncated).toBe(true)
  })

  test("binary detection uses a bounded sample", () => {
    expect(looksBinaryBody("plain text\twith tabs\r\n")).toBe(false)
    expect(looksBinaryBody("\u0001\u0002\u0003abc")).toBe(true)
    expect(looksBinaryBody(`${"a".repeat(2000)}\u0000`)).toBe(false)
  })

  test("bidi and control characters are replaced, newlines kept", () => {
    expect(sanitizeFlowText("evil‮txt.exe")).toBe("evil�txt.exe")
    expect(sanitizeFlowText("a⁦b⁩c‏d")).toBe("a�b�c�d")
    expect(sanitizeFlowText("line\nnext\ttab\u001B[31m")).toBe("line\nnext\ttab�[31m")
    expect(sanitizeFlowText("<img src=x>")).toBe("<img src=x>")
    const plain = "nothing to change"
    expect(sanitizeFlowText(plain)).toBe(plain)
  })
})
