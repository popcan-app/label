import { describe, expect, test } from "bun:test"
import { codePointLabel, maskValue, revealInvisibles, splitLines } from "./text"

describe("splitLines", () => {
  test.each([
    ["", [""]],
    ["one", ["one"]],
    ["one\n", ["one"]],
    ["one\ntwo", ["one", "two"]],
    ["one\r\ntwo\r\n", ["one", "two"]],
    ["one\rtwo", ["one", "two"]],
    ["a\n\nb", ["a", "", "b"]],
    ["a\n\n", ["a", ""]],
    ["\n", [""]],
  ])("%p", (input, expected) => {
    expect(splitLines(input).lines).toEqual(expected)
  })

  test("caps the line count and counts the rest", () => {
    const result = splitLines("a\nb\nc\nd\ne", { maxLines: 2 })
    expect(result.lines).toEqual(["a", "b"])
    expect(result.hidden).toBe(3)
  })

  test("clips very long lines", () => {
    const result = splitLines("x".repeat(50), { maxLineLength: 10 })
    expect(result.lines).toEqual(["x".repeat(10)])
    expect(result.clipped).toBe(true)
  })

  test("hostile limits never throw", () => {
    expect(splitLines("a\nb", { maxLines: Number.NaN }).lines).toEqual([])
    expect(splitLines("a\nb", { maxLines: -5 }).hidden).toBe(2)
    expect(splitLines("abc", { maxLineLength: 0 }).lines).toEqual(["a"])
  })

  test("a huge input stays bounded", () => {
    const result = splitLines("line\n".repeat(100_000), { maxLines: 100 })
    expect(result.lines.length).toBe(100)
    expect(result.hidden).toBe(99_900)
  })
})

describe("revealInvisibles", () => {
  test("plain text is one segment", () => {
    expect(revealInvisibles("hello")).toEqual([{ start: 0, text: "hello" }])
    expect(revealInvisibles("")).toEqual([{ start: 0, text: "" }])
  })

  test("tabs stay as they are", () => {
    expect(revealInvisibles("a\tb")).toEqual([{ start: 0, text: "a\tb" }])
  })

  test("bidi overrides, zero-width and control characters become labels", () => {
    expect(revealInvisibles("a‮b")).toEqual([
      { start: 0, text: "a" },
      { start: 1, text: "", hidden: "U+202E" },
      { start: 2, text: "b" },
    ])
    const labels = revealInvisibles("\u0000​⁦﻿\u007F؜")
      .map((segment) => segment.hidden)
      .filter(Boolean)
    expect(labels).toEqual(["U+0000", "U+200B", "U+2066", "U+FEFF", "U+007F", "U+061C"])
  })

  test("HTML-looking text is left to React to escape", () => {
    expect(revealInvisibles("<img src=x onerror=alert(1)>")).toEqual([
      { start: 0, text: "<img src=x onerror=alert(1)>" },
    ])
  })

  test("labels are padded upper-case code points", () => {
    expect(codePointLabel(0x1b)).toBe("U+001B")
  })
})

describe("maskValue", () => {
  test.each([
    ["", {}, "••••"],
    ["abc", {}, "••••"],
    ["sk-test-0123456789abcdef", {}, "••••••••••••"],
    ["sk-test-0123456789abcdef", { visible: 4 }, "••••••••••••cdef"],
    ["abcd", { visible: 10 }, "••••cd"],
    ["abcd", { visible: Number.NaN }, "••••"],
    ["abcd", { visible: -3 }, "••••"],
  ])("%p %p", (value, options, expected) => {
    expect(maskValue(value, options)).toBe(expected)
  })

  test("never reveals more than half of the value", () => {
    expect(maskValue("12345678", { visible: 8 }).endsWith("5678")).toBe(true)
    expect(maskValue("12345678", { visible: 8 })).not.toContain("1234")
  })
})
