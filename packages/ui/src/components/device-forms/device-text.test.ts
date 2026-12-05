import { describe, expect, test } from "bun:test"
import { deviceInspectorLabels } from "./device-inspector"
import { clampText, formatUtcTime, idleLabel, idleOptions, retryNote } from "./device-text"

describe("idleLabel", () => {
  test.each([
    [0, "Never"],
    [-60, "Never"],
    [Number.NaN, "Never"],
    [Number.POSITIVE_INFINITY, "Never"],
    [10, "1 min"],
    [300, "5 min"],
    [2700, "45 min"],
    [3600, "1 hour"],
    [7200, "2 hours"],
  ])("%p seconds is %p", (seconds, label) => {
    expect(idleLabel(seconds, deviceInspectorLabels)).toBe(label)
  })
})

describe("idleOptions", () => {
  test("keeps the current value among sorted choices", () => {
    expect(idleOptions(2700)).toEqual([0, 300, 900, 1800, 2700, 3600])
    expect(idleOptions(900)).toEqual([0, 300, 900, 1800, 3600])
    expect(idleOptions(undefined, [600, 60])).toEqual([60, 600])
  })

  test("drops invalid values and bounds the list", () => {
    expect(idleOptions(Number.NaN, [Number.NaN, -1, 60.7, 60])).toEqual([60])
    const many = Array.from({ length: 1000 }, (_, i) => i * 60)
    const options = idleOptions(999_999, many)
    expect(options.length).toBeLessThanOrEqual(12)
    expect(options).toContain(999_999)
  })
})

describe("formatUtcTime", () => {
  test.each([
    [0, "00:00"],
    [1_764_857_100_000, "14:05"],
    [-60_000, "23:59"],
    [Number.NaN, "--:--"],
    [Number.POSITIVE_INFINITY, "--:--"],
  ])("%p is %p", (ms, text) => {
    expect(formatUtcTime(ms)).toBe(text)
  })
})

describe("retryNote", () => {
  test("names tries, reason and the next time", () => {
    expect(retryNote({ attempts: 1, reason: "no slot", nextAttemptAt: 0 }, deviceInspectorLabels)).toBe(
      "Didn't come back after 1 try: no slot. Next try at 00:00 UTC",
    )
    expect(retryNote({ attempts: 3, reason: "  ", nextAttemptAt: 1_764_857_100_000 }, deviceInspectorLabels)).toBe(
      "Didn't come back after 3 tries. Next try at 14:05 UTC",
    )
  })

  test("hostile counts and reasons stay bounded text", () => {
    const note = retryNote(
      { attempts: Number.NaN, reason: "x".repeat(10_000), nextAttemptAt: Number.NaN },
      deviceInspectorLabels,
    )
    expect(note).toContain("0 tries")
    expect(note).toContain("--:--")
    expect(note.length).toBeLessThan(300)
    expect(retryNote({ attempts: -4, reason: "<b>x</b>", nextAttemptAt: 0 }, deviceInspectorLabels)).toContain(
      "0 tries: <b>x</b>.",
    )
  })
})

describe("clampText", () => {
  test("cuts on code points", () => {
    expect(clampText("abc", 5)).toBe("abc")
    expect(clampText("abcdef", 3)).toBe("abc…")
    expect(clampText("😀😀😀", 2)).toBe("😀😀…")
    expect(clampText("", 2)).toBe("")
  })
})
