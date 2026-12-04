import { describe, expect, test } from "bun:test"
import { diffLines, diffStats, toLines, type DiffLine } from "./diff"

const shape = (lines: readonly DiffLine[]) =>
  lines.map((line) => `${line.kind === "add" ? "+" : line.kind === "remove" ? "-" : " "}${line.text}`)

describe("toLines", () => {
  test.each([
    ["", []],
    ["a", ["a"]],
    ["a\n", ["a"]],
    ["a\r\nb", ["a", "b"]],
    ["\n\n", ["", ""]],
  ])("%p", (input, expected) => {
    expect(toLines(input)).toEqual(expected)
  })
})

describe("diffLines", () => {
  test("equal text is all context", () => {
    const { lines, exact } = diffLines("a\nb", "a\nb")
    expect(shape(lines)).toEqual([" a", " b"])
    expect(exact).toBe(true)
  })

  test("finds the longest common subsequence", () => {
    const { lines } = diffLines("a\nb\nc\nd", "a\nc\nx\nd")
    expect(shape(lines)).toEqual([" a", "-b", " c", "+x", " d"])
  })

  test("numbers old and new lines", () => {
    const { lines } = diffLines("a\nb", "a\nc")
    expect(lines).toEqual([
      { kind: "context", text: "a", oldNumber: 1, newNumber: 1 },
      { kind: "remove", text: "b", oldNumber: 2 },
      { kind: "add", text: "c", newNumber: 2 },
    ])
  })

  test("empty sides", () => {
    expect(shape(diffLines("", "a\nb").lines)).toEqual(["+a", "+b"])
    expect(shape(diffLines("a", "").lines)).toEqual(["-a"])
    expect(diffLines("", "").lines).toEqual([])
  })

  test("beyond the cap the changed middle becomes a whole replace", () => {
    const before = ["head", "1", "2", "3", "tail"].join("\n")
    const after = ["head", "2", "3", "4", "tail"].join("\n")
    const { lines, exact } = diffLines(before, after, { maxLines: 2 })
    expect(exact).toBe(false)
    expect(shape(lines)).toEqual([" head", "-1", "-2", "-3", "+2", "+3", "+4", " tail"])
  })

  test("the cap ignores the shared prefix and suffix", () => {
    const shared = Array.from({ length: 5000 }, (_, i) => `line ${i}`)
    const before = [...shared, "old", ...shared].join("\n")
    const after = [...shared, "new", ...shared].join("\n")
    const { lines, exact } = diffLines(before, after, { maxLines: 10 })
    expect(exact).toBe(true)
    expect(diffStats(lines)).toEqual({ added: 1, removed: 1 })
  })

  test("hostile caps fall back instead of throwing", () => {
    expect(diffLines("a\nb", "b\nc", { maxLines: Number.NaN }).exact).toBe(false)
    expect(diffLines("a\nb", "b\nc", { maxLines: -1 }).exact).toBe(false)
  })

  test("HTML-looking and bidi text is kept verbatim", () => {
    const { lines } = diffLines("<script>x</script>", "‮evil")
    expect(lines.map((line) => line.text)).toEqual(["<script>x</script>", "‮evil"])
  })
})

describe("diffStats", () => {
  test("counts additions and removals", () => {
    expect(diffStats(diffLines("a\nb\nc", "a\nx\ny").lines)).toEqual({ added: 2, removed: 2 })
    expect(diffStats([])).toEqual({ added: 0, removed: 0 })
  })
})
