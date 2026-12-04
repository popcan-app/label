import { describe, expect, test } from "bun:test"
import { countdown, displayText, formatClock, formatCountdown, needsClamp, uniqueBy } from "./inbox-format"

const now = Date.UTC(2026, 11, 4, 14, 12, 0)

describe("countdown", () => {
  const cases: [string, number, number, { expired: boolean; text: string }][] = [
    ["minutes and seconds", now + 581_000, now, { expired: false, text: "9:41" }],
    ["rounds partial seconds up", now + 1, now, { expired: false, text: "0:01" }],
    ["hours", now + 2 * 3_600_000 + 5_000, now, { expired: false, text: "2:00:05" }],
    ["days", now + 3 * 86_400_000, now, { expired: false, text: "3d" }],
    ["exactly now is expired", now, now, { expired: true, text: "0:00" }],
    ["past is expired", now - 1, now, { expired: true, text: "0:00" }],
    ["NaN expiry is expired", Number.NaN, now, { expired: true, text: "0:00" }],
    ["NaN now is expired", now + 10_000, Number.NaN, { expired: true, text: "0:00" }],
    ["infinite expiry is expired", Number.POSITIVE_INFINITY, now, { expired: true, text: "0:00" }],
    ["negative inputs", -5, -10, { expired: false, text: "0:01" }],
  ]
  for (const [name, expiresAt, at, want] of cases) {
    test(name, () => {
      const got = countdown(expiresAt, at)
      expect({ expired: got.expired, text: got.text }).toEqual(want)
      expect(got.remainingMs).toBeGreaterThanOrEqual(0)
    })
  }

  test("ticks down monotonically", () => {
    const texts = [0, 1000, 59_000, 60_000].map((step) => countdown(now + 61_000, now + step).text)
    expect(texts).toEqual(["1:01", "1:00", "0:02", "0:01"])
  })
})

describe("formatCountdown", () => {
  const cases: [number, string][] = [
    [0, "0:00"],
    [-1, "0:00"],
    [Number.NaN, "0:00"],
    [59_999, "1:00"],
    [3_599_000, "59:59"],
    [3_600_000, "1:00:00"],
    [86_399_000, "23:59:59"],
    [86_400_000, "1d"],
    [Number.MAX_SAFE_INTEGER, `${Math.floor(Math.ceil(Number.MAX_SAFE_INTEGER / 1000) / 86_400)}d`],
  ]
  for (const [ms, want] of cases) {
    test(`${ms} -> ${want}`, () => expect(formatCountdown(ms)).toBe(want))
  }
})

describe("displayText", () => {
  const cases: [string, string, number, { text: string; truncated: boolean }][] = [
    ["empty", "", 10, { text: "", truncated: false }],
    ["plain", "hello", 10, { text: "hello", truncated: false }],
    ["keeps newline and tab", "a\nb\tc", 10, { text: "a\nb\tc", truncated: false }],
    ["normalises CRLF and CR", "a\r\nb\rc", 10, { text: "a\nb\nc", truncated: false }],
    ["drops control characters", "a\u0000b\u0007c\u001bd\u007f", 10, { text: "abcd", truncated: false }],
    ["drops bidi controls", "‮evil‬ ⁦x⁩‏", 20, { text: "evil x", truncated: false }],
    [
      "drops Arabic letter mark and invisible operators",
      "a\u061cb\u2060c\u2064d\u180ee",
      10,
      { text: "abcde", truncated: false },
    ],
    ["drops BOM and zero width", "﻿a​b", 10, { text: "ab", truncated: false }],
    [
      "keeps HTML as text",
      "<img src=x onerror=alert(1)>",
      100,
      { text: "<img src=x onerror=alert(1)>", truncated: false },
    ],
    ["truncates with ellipsis", "abcdefghij", 4, { text: "abcd…", truncated: true }],
    ["exact limit", "abcd", 4, { text: "abcd", truncated: false }],
    ["trims before ellipsis", "ab   cdef", 5, { text: "ab…", truncated: true }],
    ["does not split surrogate pairs", "ab😀cd", 3, { text: "ab…", truncated: true }],
    ["bad limit falls back", "abc", Number.NaN, { text: "abc", truncated: false }],
    ["zero limit falls back", "abc", 0, { text: "abc", truncated: false }],
  ]
  for (const [name, input, max, want] of cases) {
    test(name, () => expect(displayText(input, max)).toEqual(want))
  }

  test("caps giant input", () => {
    const got = displayText("x".repeat(1_000_000))
    expect(got.truncated).toBe(true)
    expect(got.text.length).toBe(4001)
  })
})

const key = (item: { value: string }) => item.value

describe("uniqueBy", () => {
  const cases: [string, { value: string }[], string[]][] = [
    ["empty", [], []],
    ["no duplicates", [{ value: "a" }, { value: "b" }], ["a", "b"]],
    ["keeps the first of each", [{ value: "a" }, { value: "b" }, { value: "a" }], ["a", "b"]],
    ["empty keys collapse", [{ value: "" }, { value: "" }], [""]],
    [
      "prototype names are plain keys",
      [{ value: "__proto__" }, { value: "constructor" }, { value: "__proto__" }],
      ["__proto__", "constructor"],
    ],
  ]
  for (const [name, input, want] of cases) {
    test(name, () => expect(uniqueBy(input, key).map(key)).toEqual(want))
  }
})

describe("needsClamp", () => {
  const cases: [string, string, number, boolean][] = [
    ["short", "hello", 180, false],
    ["long", "x".repeat(181), 180, true],
    ["many lines", "a\nb\nc\nd", 180, true],
    ["two lines", "a\nb", 180, false],
    ["bad chars falls back", "x".repeat(181), Number.NaN, true],
    ["empty", "", 180, false],
  ]
  for (const [name, input, chars, want] of cases) {
    test(name, () => expect(needsClamp(input, chars)).toBe(want))
  }
})

describe("formatClock", () => {
  test("defaults to UTC and 24-hour time", () => expect(formatClock(now)).toBe("14:12"))
  test("honours the time zone", () => expect(formatClock(now, { timeZone: "Asia/Tokyo" })).toBe("23:12"))
  test("falls back on an unknown time zone", () =>
    expect(formatClock(now, { timeZone: "Nowhere/Example" })).toBe("14:12"))
  test("empty for NaN", () => expect(formatClock(Number.NaN)).toBe(""))
  test("empty for out of range", () => expect(formatClock(9e15)).toBe(""))
})
