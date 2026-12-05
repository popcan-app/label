import { describe, expect, test } from "bun:test"
import {
  countdownLabel,
  groupUserCode,
  isAtBottom,
  safeHttpUrl,
  shortenText,
  strongSpans,
  toolJson,
} from "./agent-format"

describe("shortenText", () => {
  test.each([
    ["short", 10, "short", false],
    ["exactly", 7, "exactly", false],
    ["longer text", 6, "longer", true],
    ["anything", 0, "", true],
    ["anything", -5, "", true],
    ["anything", Number.NaN, "", true],
    ["anything", Number.POSITIVE_INFINITY, "anything", false],
    ["", 3, "", false],
  ])("%p capped at %p", (input, max, text, clipped) => {
    expect(shortenText(input, max)).toEqual({ text, clipped })
  })

  test("never splits a surrogate pair", () => {
    expect(shortenText("ab😀cd", 3)).toEqual({ text: "ab", clipped: true })
  })
})

describe("strongSpans", () => {
  test.each([
    ["plain", [{ text: "plain", strong: false, at: 0 }]],
    [
      "a **b** c",
      [
        { text: "a ", strong: false, at: 0 },
        { text: "b", strong: true, at: 2 },
        { text: " c", strong: false, at: 7 },
      ],
    ],
    ["**x**", [{ text: "x", strong: true, at: 0 }]],
    ["open ** only", [{ text: "open ** only", strong: false, at: 0 }]],
    ["empty **** pair", [{ text: "empty **** pair", strong: false, at: 0 }]],
    ["", []],
  ])("%p", (input, expected) => {
    expect(strongSpans(input)).toEqual(expected)
  })

  test("caps the number of spans and keeps every character", () => {
    const input = "**a** ".repeat(500)
    const spans = strongSpans(input, 10)
    expect(spans.length).toBeLessThanOrEqual(12)
    expect(spans.map((span) => (span.strong ? `**${span.text}**` : span.text)).join("")).toBe(input)
  })
})

describe("isAtBottom", () => {
  test.each([
    [900, 1000, 100, true],
    [880, 1000, 100, true],
    [800, 1000, 100, false],
    [0, 100, 100, true],
    [Number.NaN, 1000, 100, true],
    [0, Number.POSITIVE_INFINITY, 100, true],
  ])("top %p height %p client %p", (top, height, client, expected) => {
    expect(isAtBottom(top, height, client)).toBe(expected)
  })

  test("a negative threshold counts as zero", () => {
    expect(isAtBottom(899, 1000, 100, -10)).toBe(false)
    expect(isAtBottom(900, 1000, 100, -10)).toBe(true)
  })
})

describe("countdownLabel", () => {
  test.each([
    [0, "0:00"],
    [-1000, "0:00"],
    [Number.NaN, "0:00"],
    [Number.POSITIVE_INFINITY, "0:00"],
    [1, "0:01"],
    [59_000, "0:59"],
    [60_000, "1:00"],
    [872_000, "14:32"],
    [3_600_000, "1:00:00"],
    [3_661_500, "1:01:02"],
    [1e15, "99:59:59"],
  ])("%p ms", (ms, expected) => {
    expect(countdownLabel(ms)).toBe(expected)
  })
})

describe("groupUserCode", () => {
  test.each([
    ["WDJB-MJHT", ["WDJB", "MJHT"]],
    ["wdjbmjht", ["WDJB", "MJHT"]],
    ["ABC", ["ABC"]],
    ["", []],
    ["<img src=x>", ["IMGS", "RCX"]],
    ["A\u202eB\u0000C\u200bD", ["ABCD"]],
    ["１２３４", []],
  ])("%p", (code, expected) => {
    expect(groupUserCode(code)).toEqual(expected)
  })

  test("caps the length", () => {
    expect(groupUserCode("A".repeat(10_000)).join("")).toHaveLength(32)
  })

  test("a bad group size falls back to one or four", () => {
    expect(groupUserCode("ABCDEFGH", 0)).toEqual(["A", "B", "C", "D", "E", "F", "G", "H"])
    expect(groupUserCode("ABCDEFGH", Number.NaN)).toEqual(["ABCD", "EFGH"])
  })
})

describe("safeHttpUrl", () => {
  test.each([
    ["https://example.com/device", "https://example.com/device"],
    ["  http://login.example.test/activate?code=1  ", "http://login.example.test/activate?code=1"],
    ["HTTPS://EXAMPLE.COM", "HTTPS://EXAMPLE.COM"],
    ["javascript:alert(1)", null],
    ["data:text/html,<script>alert(1)</script>", null],
    ["//example.com", null],
    ["https://", null],
    ["https://user@example.com", null],
    ["https://example.com\\@evil.example", null],
    ["https://exa mple.com", null],
    ["https://example.com/\u202egnp.exe", null],
    ["https://example.com/\n", "https://example.com/"],
    ["https://example.com/\nmore", null],
    ["", null],
    [`https://example.com/${"a".repeat(3000)}`, null],
  ])("%p", (url, expected) => {
    expect(safeHttpUrl(url)).toBe(expected)
  })
})

describe("toolJson", () => {
  test("pretty prints with two spaces and keeps key order", () => {
    expect(toolJson({ app: "com.example.shop", count: 2, tags: ["a", "b"], nested: {} }).text).toBe(
      '{\n  "app": "com.example.shop",\n  "count": 2,\n  "tags": [\n    "a",\n    "b"\n  ],\n  "nested": {}\n}',
    )
  })

  test.each([
    [null, "null"],
    [true, "true"],
    [0, "0"],
    [Number.NaN, "null"],
    [Number.NEGATIVE_INFINITY, "null"],
    [10n, "10"],
    [[], "[]"],
    [{}, "{}"],
    [{ skip: undefined, fn: () => 1 }, "{}"],
    [[undefined], "[\n  null\n]"],
  ])("%p", (value, expected) => {
    expect(toolJson(value)).toEqual({ text: expected, truncated: false })
  })

  test("undefined renders as nothing", () => {
    expect(toolJson(undefined)).toEqual({ text: "", truncated: false })
  })

  test("parses JSON-looking strings and leaves other strings as text", () => {
    expect(toolJson('{"a":1}').text).toBe('{\n  "a": 1\n}')
    expect(toolJson("[1, 2").text).toBe("[1, 2")
    expect(toolJson("Launched in 1.2 s").text).toBe("Launched in 1.2 s")
  })

  test("caps the total length", () => {
    const result = toolJson({ text: "x".repeat(50_000) }, { maxChars: 100 })
    expect(result.truncated).toBe(true)
    expect(result.text.length).toBe(101)
    expect(result.text.endsWith("…")).toBe(true)
  })

  test("caps long strings inside values", () => {
    const result = toolJson({ text: "y".repeat(5000) }, { maxString: 10 })
    expect(result.text).toBe('{\n  "text": "yyyyyyyyyy…"\n}')
  })

  test("caps items per container and says how many are left", () => {
    const array = toolJson(
      Array.from({ length: 10 }, (_, index) => index),
      { maxItems: 3 },
    ).text
    expect(array).toBe('[\n  0,\n  1,\n  2,\n  "… 7 more"\n]')
    const object = toolJson({ a: 1, b: 2, c: 3 }, { maxItems: 1 }).text
    expect(object).toBe('{\n  "a": 1,\n  "… 2 more"\n}')
  })

  test("caps depth", () => {
    const deep = { a: { b: { c: { d: 1 } } } }
    expect(toolJson(deep, { maxDepth: 2 }).text).toBe('{\n  "a": {\n    "b": "{…}"\n  }\n}')
  })

  test("survives cycles and throwing getters", () => {
    const cyclic: Record<string, unknown> = { name: "loop" }
    cyclic.self = cyclic
    expect(toolJson(cyclic).text).toContain('"self": "[Circular]"')
    const hostile = Object.defineProperty({}, "boom", {
      enumerable: true,
      get() {
        throw new Error("no")
      },
    })
    expect(toolJson(hostile).text).toBe('{\n  "boom": "[Unreadable]"\n}')
  })

  test("survives hostile proxies and throwing array items", () => {
    const keysThrow = new Proxy(
      {},
      {
        ownKeys() {
          throw new Error("no")
        },
      },
    )
    expect(toolJson({ a: keysThrow }).text).toBe('{\n  "a": "[Unreadable]"\n}')
    const revocable = Proxy.revocable([], {})
    revocable.revoke()
    expect(toolJson([revocable.proxy]).text).toBe('[\n  "[Unreadable]"\n]')
    const items = Object.defineProperty([1, 2], 0, {
      get() {
        throw new Error("no")
      },
    })
    expect(toolJson(items).text).toBe('[\n  "[Unreadable]",\n  2\n]')
  })

  test("repeated references that are not cycles print twice", () => {
    const shared = { x: 1 }
    expect(toolJson({ a: shared, b: shared }).text).not.toContain("Circular")
  })

  test("hostile strings stay escaped JSON text", () => {
    const text = toolJson({ html: "<script>alert(1)</script>", bidi: "\u202eevil", nul: "\u0000" }).text
    expect(text).toContain('"<script>alert(1)</script>"')
    expect(text).toContain("\\u0000")
    expect(text).toContain("\u202eevil")
  })

  test("bad limits fall back to safe values", () => {
    expect(toolJson([1, 2], { maxItems: Number.NaN, maxChars: Number.NaN }).text).toBe("[\n  1,\n  2\n]")
    expect(toolJson([1, 2], { maxItems: 0 }).text).toBe('[\n  1,\n  "… 1 more"\n]')
  })

  test("equal input gives equal output", () => {
    const value = { b: [1, { c: "d" }], a: null }
    expect(toolJson(value)).toEqual(toolJson(structuredClone(value)))
  })
})
