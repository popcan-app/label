import { describe, expect, test } from "bun:test"
import { diffLines, diffStats, diffWords, splitRows, toLines, wordMarks, type DiffLine } from "./diff"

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

const cut = (text: string, ranges: readonly { start: number; end: number }[]) =>
  ranges.map((range) => text.slice(range.start, range.end))

describe("diffWords", () => {
  test("marks only the words that changed", () => {
    const before = "const total = sum(items, 0)"
    const after = "const total = sum(items, 10) + tax"
    const words = diffWords(before, after)
    expect(words && cut(before, words.removed)).toEqual(["0"])
    expect(words && cut(after, words.added)).toEqual(["10", " + tax"])
  })

  test("gives no marks when the lines share too little or are too long", () => {
    expect(diffWords("alpha beta gamma", "one two three")).toBeUndefined()
    expect(diffWords("a ".repeat(500), "b ".repeat(500))).toBeUndefined()
    expect(diffWords("", "x")).toBeUndefined()
    expect(diffWords("same", "same")).toEqual({ removed: [], added: [] })
  })

  test("never marks past the text, on random input", () => {
    let seed = 11
    const next = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    const alphabet = "ab c\t.é‮_1"
    const word = () => {
      let out = ""
      for (let i = Math.floor(next() * 30); i > 0; i--) out += alphabet[Math.floor(next() * alphabet.length)] ?? ""
      return out
    }
    for (let run = 0; run < 500; run++) {
      const before = word()
      const after = word()
      const words = diffWords(before, after, { minShared: 0 })
      for (const range of words?.removed ?? []) expect(range.end).toBeLessThanOrEqual(before.length)
      for (const range of words?.added ?? []) expect(range.end).toBeLessThanOrEqual(after.length)
    }
  })
})

describe("wordMarks and splitRows", () => {
  const { lines } = diffLines(
    "keep\nlet a = 1\nlet b = 2\ngone\n",
    "keep\nlet a = 3\nlet b = 2\nnew line here\nextra\n",
  )

  test("pairs removed and added lines in order", () => {
    const marks = wordMarks(lines)
    const removed = lines.findIndex((line) => line.kind === "remove" && line.text === "let a = 1")
    const added = lines.findIndex((line) => line.kind === "add" && line.text === "let a = 3")
    expect(marks.get(removed)).toEqual([{ start: 8, end: 9 }])
    expect(marks.get(added)).toEqual([{ start: 8, end: 9 }])
    expect(wordMarks(lines, { maxPairs: 0 }).size).toBe(0)
  })

  test("splits into old and new columns", () => {
    const rows = splitRows(lines).map((row) => [row.left?.line.text ?? "", row.right?.line.text ?? ""])
    expect(rows).toEqual([
      ["keep", "keep"],
      ["let a = 1", "let a = 3"],
      ["let b = 2", "let b = 2"],
      ["gone", "new line here"],
      ["", "extra"],
    ])
    expect(splitRows([{ kind: "add", text: "x", newNumber: 1 }])).toEqual([
      { left: undefined, right: { line: { kind: "add", text: "x", newNumber: 1 }, index: 0 } },
    ])
  })
})
