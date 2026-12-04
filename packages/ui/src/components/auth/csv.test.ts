import { describe, expect, test } from "bun:test"
import {
  assignField,
  columnHeaders,
  detectDelimiter,
  guessMapping,
  isTruncated,
  missingFields,
  normalizeName,
  parseCsv,
  type CsvDelimiter,
} from "./csv"

describe("parseCsv", () => {
  const cases: [string, string, string[][]][] = [
    ["empty input", "", []],
    ["single cell", "a", [["a"]]],
    [
      "simple rows",
      "a,b\nc,d",
      [
        ["a", "b"],
        ["c", "d"],
      ],
    ],
    [
      "CRLF and trailing newline",
      "a,b\r\nc,d\r\n",
      [
        ["a", "b"],
        ["c", "d"],
      ],
    ],
    ["lone CR", "a\rb", [["a"], ["b"]]],
    ["blank lines skipped", "a\n\n\nb\n", [["a"], ["b"]]],
    [
      "empty cells kept",
      ",,\na,,",
      [
        ["", "", ""],
        ["a", "", ""],
      ],
    ],
    ["quoted delimiter", '"a,b",c', [["a,b", "c"]]],
    ["escaped quote", '"say ""hi""",x', [['say "hi"', "x"]]],
    ["newline inside quotes", '"line 1\nline 2",x', [["line 1\nline 2", "x"]]],
    ["quote inside unquoted cell is literal", 'ab"c,d', [['ab"c', "d"]]],
    ["text after closing quote is kept", '"ab"cd,e', [["abcd", "e"]]],
    [
      "BOM stripped",
      "\uFEFFname,age\nA,1",
      [
        ["name", "age"],
        ["A", "1"],
      ],
    ],
    [
      "semicolons detected",
      "a;b;c\n1;2;3",
      [
        ["a", "b", "c"],
        ["1", "2", "3"],
      ],
    ],
    [
      "tabs detected",
      "a\tb\n1\t2",
      [
        ["a", "b"],
        ["1", "2"],
      ],
    ],
  ]
  test.each(cases)("%s", (_, input, rows) => {
    const result = parseCsv(input)
    expect(result.rows).toEqual(rows)
    expect(result.error).toBeNull()
    expect(isTruncated(result.truncated)).toBe(false)
  })

  test("counts the widest row", () => {
    expect(parseCsv("a\nb,c,d\ne,f").columns).toBe(3)
  })

  test("reports an unterminated quote and keeps what it read", () => {
    const result = parseCsv('a,b\n"open,c')
    expect(result.error).toBe("unterminated-quote")
    expect(result.rows).toEqual([["a", "b"], ["open,c"]])
  })

  test("caps rows without reading further", () => {
    const input = Array.from({ length: 100 }, (_, i) => `r${i}`).join("\n")
    const result = parseCsv(input, { maxRows: 3 })
    expect(result.rows).toEqual([["r0"], ["r1"], ["r2"]])
    expect(result.truncated.rows).toBe(true)
  })

  test("does not flag rows when the cap is met exactly", () => {
    expect(parseCsv("a\nb\n", { maxRows: 2 }).truncated.rows).toBe(false)
  })

  test("caps columns, cell length and input length", () => {
    const wide = parseCsv("1,2,3,4,5", { maxColumns: 2 })
    expect(wide.rows).toEqual([["1", "2"]])
    expect(wide.truncated.columns).toBe(true)

    const long = parseCsv(`${"x".repeat(50)},y`, { maxCell: 10 })
    expect(long.rows).toEqual([["x".repeat(10), "y"]])
    expect(long.truncated.cell).toBe(true)

    const big = parseCsv("abcdef\nghij", { maxLength: 4 })
    expect(big.rows).toEqual([["abcd"]])
    expect(big.truncated.length).toBe(true)
  })

  test("treats bad limits as defaults or zero", () => {
    expect(parseCsv("a,b", { maxRows: Number.NaN }).rows).toEqual([["a", "b"]])
    expect(parseCsv("a,b", { maxRows: -5 }).rows).toEqual([])
    expect(parseCsv("a,b", { maxColumns: 0 }).rows).toEqual([])
  })

  test("stays bounded on hostile input", () => {
    const quotes = '"'.repeat(200_001)
    const result = parseCsv(quotes, { maxCell: 100 })
    expect(result.rows.length).toBeLessThanOrEqual(1)
    expect(result.rows[0]?.[0]?.length ?? 0).toBeLessThanOrEqual(100)

    const many = ",".repeat(100_000)
    const wide = parseCsv(many)
    expect(wide.rows[0]?.length).toBe(64)
    expect(wide.truncated.columns).toBe(true)
  })

  test("keeps hostile text as plain data", () => {
    const input = '<img src=x onerror=alert(1)>,"\u202Egnp.exe",\u0000\u0007'
    expect(parseCsv(input).rows).toEqual([["<img src=x onerror=alert(1)>", "\u202Egnp.exe", "\u0000\u0007"]])
  })

  test("honours an explicit delimiter", () => {
    expect(parseCsv("a;b,c", { delimiter: "," }).rows).toEqual([["a;b", "c"]])
  })
})

describe("detectDelimiter", () => {
  const cases: [string, CsvDelimiter][] = [
    ["a,b,c", ","],
    ["a;b;c", ";"],
    ["a\tb", "\t"],
    ['"x;y;z",b', ","],
    ["", ","],
    ["a;b\nc,d,e,f", ";"],
  ]
  test.each(cases)("%j", (input, expected) => {
    expect(detectDelimiter(input)).toBe(expected)
  })
})

const fallback = (index: number) => `Column ${index + 1}`

describe("columnHeaders", () => {
  test("uses the first row when it is a header and fills blanks", () => {
    expect(columnHeaders([["Name", " ", "Email"]], 4, true, fallback)).toEqual([
      "Name",
      "Column 2",
      "Email",
      "Column 4",
    ])
  })
  test("numbers columns without a header", () => {
    expect(columnHeaders([["a", "b"]], 2, false, fallback)).toEqual(["Column 1", "Column 2"])
  })
  test("handles no columns", () => {
    expect(columnHeaders([], -1, true, fallback)).toEqual([])
  })
})

describe("mapping", () => {
  const fields = [
    { id: "name", label: "Name", required: true },
    { id: "email", label: "Email address", aliases: ["e-mail"], required: true },
    { id: "note", label: "Note" },
  ]

  test("normalizeName keeps ascii letters and digits only", () => {
    expect(normalizeName(" E-Mail_Address ")).toBe("emailaddress")
    expect(normalizeName("<script>")).toBe("script")
    expect(normalizeName("x".repeat(100)).length).toBe(64)
  })

  test("guessMapping matches ids, labels and aliases once", () => {
    expect(guessMapping(["NAME", "E-mail", "name", "", "Email Address"], fields)).toEqual([
      "name",
      "email",
      null,
      null,
      null,
    ])
  })

  test("missingFields lists unmapped required fields", () => {
    expect(missingFields(fields, ["name", null]).map((f) => f.id)).toEqual(["email"])
    expect(missingFields(fields, ["email", "name"])).toEqual([])
  })

  test("assignField moves a field to one column", () => {
    expect(assignField(["name", null, "email"], 1, "name")).toEqual([null, "name", "email"])
    expect(assignField(["name", null], 0, null)).toEqual([null, null])
  })
})
