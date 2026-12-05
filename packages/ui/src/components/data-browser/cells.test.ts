import { describe, expect, test } from "bun:test"
import {
  jsonTokens,
  blobLabel,
  capText,
  columnTypeOf,
  columnWidth,
  compactJson,
  hexDump,
  makeTimeFormatter,
  prettyJson,
  previewCellText,
  resultSummary,
  stripBidi,
  toEpochMs,
  viewCell,
  visibleFiles,
  type CellValue,
  type ColumnType,
} from "./cells"

const utc = makeTimeFormatter("UTC")

describe("columnTypeOf", () => {
  const cases: [string | undefined | null, ColumnType][] = [
    ["INTEGER", "integer"],
    ["bigint", "integer"],
    ["VARCHAR(40)", "text"],
    ["TEXT", "text"],
    ["CLOB", "text"],
    ["BLOB", "blob"],
    ["", "blob"],
    [undefined, "blob"],
    [null, "blob"],
    ["REAL", "real"],
    ["DOUBLE PRECISION", "real"],
    ["FLOAT", "real"],
    ["NUMERIC", "real"],
    ["DECIMAL(10,5)", "real"],
    ["BOOLEAN", "bool"],
    ["JSON", "json"],
    ["DATETIME", "time"],
    ["TIMESTAMP", "time"],
    ["X".repeat(10_000) + "INT", "real"],
  ]
  test.each(cases)("%p is %p", (declared, expected) => {
    expect(columnTypeOf(declared)).toBe(expected)
  })
})

describe("viewCell", () => {
  const cases: [CellValue, ColumnType, string, string | undefined][] = [
    [null, "text", "null", undefined],
    [42, "integer", "number", "42"],
    [-0.5, "real", "number", "-0.5"],
    [Number.NaN, "real", "number", "NaN"],
    [Number.POSITIVE_INFINITY, "real", "number", "Infinity"],
    [Number.NEGATIVE_INFINITY, "integer", "number", "-Infinity"],
    ["9007199254740993", "integer", "number", "9007199254740993"],
    [1, "bool", "bool", "true"],
    [0, "bool", "bool", "false"],
    [2, "bool", "number", "2"],
    [true, "text", "bool", "true"],
    [1765065600, "time", "time", "2025-12-07 00:00:00"],
    [Number.NaN, "time", "number", "NaN"],
    ['{ "a": 1 }', "json", "json", '{"a":1}'],
    ["hello", "text", "text", "hello"],
    ["", "text", "text", ""],
    [{ type: "blob", size: 2150 }, "blob", "blob", "BLOB · 2.1 KB"],
    [{ type: "blob", size: -1 }, "blob", "blob", "BLOB · —"],
  ]
  test.each(cases)("%p as %p is %p", (value, type, kind, text) => {
    const view = viewCell(value, { type }, utc)
    expect(view.kind).toBe(kind as typeof view.kind)
    if (text !== undefined && "text" in view) expect(view.text).toBe(text)
  })

  test("milliseconds unit", () => {
    const view = viewCell(1765065600000, { type: "time", timeUnit: "ms" }, utc)
    expect(view).toEqual({
      kind: "time",
      text: "2025-12-07 00:00:00",
      raw: "1765065600000",
      iso: "2025-12-07T00:00:00Z",
    })
  })

  test("empty text is flagged", () => {
    const view = viewCell("", { type: "text" }, utc)
    expect(view.kind === "text" && view.empty).toBe(true)
  })

  test("long text is capped in preview and title", () => {
    const view = viewCell("a".repeat(1_000_000), { type: "text" }, utc)
    if (view.kind !== "text") throw new Error("kind")
    expect(view.text.length).toBeLessThanOrEqual(161)
    expect(view.full.length).toBe(2000)
  })

  test("hostile strings pass through as plain text", () => {
    const view = viewCell("<img src=x onerror=alert(1)>", { type: "text" }, utc)
    expect(view.kind === "text" && view.text).toBe("<img src=x onerror=alert(1)>")
  })
})

describe("makeTimeFormatter", () => {
  test("formats in the given zone", () => {
    expect(makeTimeFormatter("Asia/Tokyo")(0)?.text).toBe("1970-01-01 09:00:00")
    expect(makeTimeFormatter("America/New_York")(0)?.text).toBe("1969-12-31 19:00:00")
  })

  test("an unknown zone falls back to UTC", () => {
    expect(makeTimeFormatter("Not/AZone")(0)?.text).toBe("1970-01-01 00:00:00")
  })

  test("out of range and non-finite values give null", () => {
    expect(utc(Number.NaN)).toBeNull()
    expect(utc(1e20)).toBeNull()
    expect(utc(Number.POSITIVE_INFINITY, "ms")).toBeNull()
  })

  test("negative epochs work", () => {
    expect(utc(-1)?.iso).toBe("1969-12-31T23:59:59Z")
  })

  test("toEpochMs", () => {
    expect(toEpochMs(2)).toBe(2000)
    expect(toEpochMs(2, "ms")).toBe(2)
    expect(toEpochMs(8.64e15 + 1, "ms")).toBeNull()
  })
})

describe("previewCellText", () => {
  const cases: [string, number, string][] = [
    ["", 10, ""],
    ["line one\nline two", 50, "line one line two"],
    ["a\r\n\r\n\tb", 50, "a b"],
    ["abc", 0, "…"],
    ["abcdef", 3, "abc…"],
    ["abc", 3, "abc"],
    ["a‮b⁦c", 50, "a�b�c"],
    ["a\u0000b\u007Fc", 50, "a�b�c"],
    ["x", Number.NaN, "…"],
    ["a  b", 3, "a b"],
    ["a \n\t b c", 3, "a b…"],
  ]
  test.each(cases)("%p capped at %p", (input, max, expected) => {
    expect(previewCellText(input, max)).toBe(expected)
  })
})

describe("capText and stripBidi", () => {
  test("cap", () => {
    expect(capText("abcdef", 4)).toEqual({ text: "abcd", hidden: 2 })
    expect(capText("ab", 4)).toEqual({ text: "ab", hidden: 0 })
    expect(capText("ab", -1)).toEqual({ text: "", hidden: 2 })
  })
  test("strip", () => {
    expect(stripBidi("a‮b")).toBe("a�b")
    expect(stripBidi("plain عربى")).toBe("plain عربى")
  })
})

describe("compactJson", () => {
  const cases: [string, number, string][] = [
    ['{ "a" : [1, 2] }', 100, '{"a":[1,2]}'],
    ['{"text": "keep  spaces"}', 100, '{"text":"keep  spaces"}'],
    ['{"q": "say \\"hi\\" { }"}', 100, '{"q":"say \\"hi\\" { }"}'],
    ['{"a": 1, "b": 2}', 5, '{"a":…'],
    ["not json at all", 100, "notjsonatall"],
    ['{"x":"‮"}', 100, '{"x":"�"}'],
    ["", 10, ""],
  ]
  test.each(cases)("%p", (input, max, expected) => {
    expect(compactJson(input, max)).toBe(expected)
  })

  test("is bounded on huge input", () => {
    expect(compactJson(`[${"1,".repeat(1_000_000)}1]`, 50).length).toBe(51)
  })
})

describe("prettyJson", () => {
  test("indents objects and arrays", () => {
    expect(prettyJson('{"a":1,"b":[1,2],"c":{},"d":[ ]}')).toEqual({
      text: '{\n  "a": 1,\n  "b": [\n    1,\n    2\n  ],\n  "c": {},\n  "d": []\n}',
      valid: true,
      truncated: false,
    })
  })

  test("keeps strings with structure characters intact", () => {
    expect(prettyJson('{"s":"a,b:{c}[d] \\" e"}').text).toBe('{\n  "s": "a,b:{c}[d] \\" e"\n}')
  })

  test("scalars and plain text are returned as they are", () => {
    expect(prettyJson("42")).toEqual({ text: "42", valid: false, truncated: false })
    expect(prettyJson("hello, world")).toEqual({ text: "hello, world", valid: false, truncated: false })
  })

  test("unbalanced input falls back to the raw text", () => {
    expect(prettyJson('{"a":[1,2}}}')).toEqual({ text: '{"a":[1,2}}}', valid: false, truncated: false })
    expect(prettyJson('{"a":"open')).toEqual({ text: '{"a":"open', valid: false, truncated: false })
  })

  test("output is capped", () => {
    const result = prettyJson(`[${"1,".repeat(100_000)}1]`, { maxChars: 1000 })
    expect(result.truncated).toBe(true)
    expect(result.text.length).toBeLessThanOrEqual(1000)
  })

  test("deep nesting caps the indent", () => {
    const depth = 10_000
    const result = prettyJson("[".repeat(depth) + "1" + "]".repeat(depth), { maxChars: 10_000_000, maxIndent: 4 })
    expect(result.valid).toBe(true)
    const widest = Math.max(...result.text.split("\n").map((line) => line.length - line.trimStart().length))
    expect(widest).toBe(8)
  })

  test("HTML-looking strings stay text", () => {
    expect(prettyJson('{"h":"<script>alert(1)</script>"}').text).toContain("<script>alert(1)</script>")
  })
})

describe("hexDump", () => {
  test("formats rows of sixteen bytes", () => {
    const bytes = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52, 0x41]
    const dump = hexDump(bytes)
    expect(dump.rows).toEqual([
      { offset: "00000000", hex: "89 50 4e 47 0d 0a 1a 0a 00 00 00 0d 49 48 44 52", ascii: ".PNG........IHDR" },
      { offset: "00000010", hex: "41", ascii: "A" },
    ])
    expect(dump.hidden).toBe(0)
  })

  test("caps the number of bytes", () => {
    const dump = hexDump(new Uint8Array(1_000_000), { maxBytes: 64 })
    expect(dump.rows.length).toBe(4)
    expect(dump.shown).toBe(64)
    expect(dump.hidden).toBe(1_000_000 - 64)
  })

  test("hostile numbers are masked to bytes", () => {
    expect(hexDump([Number.NaN, -1, 256, 3.9, Number.POSITIVE_INFINITY]).rows[0]?.hex).toBe("00 ff 00 03 00")
  })

  test("HTML bytes render as dots or plain characters", () => {
    const dump = hexDump([...new TextEncoder().encode("<b>")])
    expect(dump.rows[0]?.ascii).toBe("<b>")
  })

  test("empty and invalid limits", () => {
    expect(hexDump([]).rows).toEqual([])
    expect(hexDump([1, 2], { maxBytes: Number.NaN }).hidden).toBe(2)
    expect(hexDump([1, 2, 3], { width: 0 }).rows.length).toBe(3)
  })
})

describe("labels", () => {
  test("blobLabel", () => {
    expect(blobLabel(0)).toBe("BLOB · 0 B")
    expect(blobLabel(2150)).toBe("BLOB · 2.1 KB")
  })

  test("resultSummary", () => {
    expect(resultSummary({ rowCount: 4, durationMs: 3.4 })).toBe("4 rows in 3 ms")
    expect(resultSummary({ rowCount: 1, durationMs: 0 })).toBe("1 row in 0 ms")
    expect(resultSummary({ rowCount: 12345, durationMs: 18, truncated: true })).toBe("12,345 rows in 18 ms (truncated)")
    expect(resultSummary({ rowCount: Number.NaN, durationMs: -5 })).toBe("0 rows in 0 ms")
  })

  test("columnWidth", () => {
    expect(columnWidth({ type: "text" })).toBe(200)
    expect(columnWidth({ type: "text", width: 10 })).toBe(48)
    expect(columnWidth({ type: "text", width: 1e9 })).toBe(800)
    expect(columnWidth({ type: "integer", width: Number.NaN })).toBe(96)
  })

  test("visibleFiles", () => {
    expect(visibleFiles(["a", "b", "c"])).toEqual({ shown: ["a", "b", "c"], hidden: 0 })
    expect(visibleFiles(["a", "b", "c", "d"])).toEqual({ shown: ["a", "b"], hidden: 2 })
    expect(visibleFiles([])).toEqual({ shown: [], hidden: 0 })
  })
})

describe("jsonTokens", () => {
  test("splits pretty JSON into kinds and keeps every character", () => {
    const text = '{\n  "a": [1, -2.5e3],\n  "b": "x\\"y",\n  "c": null,\n  "d": trueish\n}'
    const tokens = jsonTokens(text)
    expect(tokens.map((t) => t.text).join("")).toBe(text)
    const kinds = tokens.filter((t) => t.kind !== "plain").map((t) => `${t.kind}:${t.text}`)
    expect(kinds).toEqual([
      'key:"a"',
      "number:1",
      "number:-2.5e3",
      'key:"b"',
      'string:"x\\"y"',
      'key:"c"',
      "literal:null",
      'key:"d"',
    ])
  })

  test("an unterminated string and the token cap never lose text", () => {
    const open = '{"a": "never closed'
    expect(
      jsonTokens(open)
        .map((t) => t.text)
        .join(""),
    ).toBe(open)
    const many = "[" + "1,".repeat(1000) + "1]"
    const capped = jsonTokens(many, 10)
    expect(capped.length).toBeLessThanOrEqual(11)
    expect(capped.map((t) => t.text).join("")).toBe(many)
  })
})
