import { describe, expect, test } from "bun:test"
import { diffLines, diffStats, splitRows, toLines, wordMarks, type DiffLine, type WordMarkLimits } from "./diff"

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

const wordsOf = (before: string, after: string, limits?: WordMarkLimits) => {
  const marks = wordMarks(
    [
      { kind: "remove", text: before },
      { kind: "add", text: after },
    ],
    limits,
  )
  return marks.size === 0 ? undefined : { removed: marks.get(0) ?? [], added: marks.get(1) ?? [] }
}

describe("wordMarks of one pair", () => {
  test("marks only the words that changed", () => {
    const before = "const total = sum(items, 0)"
    const after = "const total = sum(items, 10) + tax"
    const words = wordsOf(before, after)
    expect(words && cut(before, words.removed)).toEqual(["0"])
    expect(words && cut(after, words.added)).toEqual(["10", " + tax"])
  })

  test("gives no marks when the lines share too little or are too long", () => {
    expect(wordsOf("alpha beta gamma", "one two three")).toBeUndefined()
    expect(wordsOf("a ".repeat(500), "b ".repeat(500))).toBeUndefined()
    expect(wordsOf("", "x")).toBeUndefined()
    expect(wordsOf("same", "same")).toBeUndefined()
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
      const words = wordsOf(before, after, { minShared: 0 })
      if (!words) continue
      expectRanges(before, words.removed)
      expectRanges(after, words.added)
      expect(unmarked(before, words.removed)).toBe(unmarked(after, words.added))
    }
  })
})

function expectRanges(text: string, ranges: readonly { start: number; end: number }[]) {
  let at = 0
  for (const range of ranges) {
    expect(range.start).toBeGreaterThanOrEqual(at)
    expect(range.end).toBeGreaterThan(range.start)
    expect(range.end).toBeLessThanOrEqual(text.length)
    at = range.end + 1
  }
}

function unmarked(text: string, ranges: readonly { start: number; end: number }[]) {
  let out = ""
  let at = 0
  for (const range of ranges) {
    out += text.slice(at, range.start)
    at = range.end
  }
  return out + text.slice(at)
}

function seeded(seed: number) {
  let state = seed
  return () => {
    state = (state * 16807) % 2147483647
    return state / 2147483647
  }
}

function randomLines(next: () => number, count: number, kinds: readonly string[]): DiffLine[] {
  const alphabet = "ab c.=1"
  return Array.from({ length: count }, () => {
    let text = ""
    for (let i = Math.floor(next() * 12); i > 0; i--) text += alphabet[Math.floor(next() * alphabet.length)] ?? ""
    return { kind: kinds[Math.floor(next() * kinds.length)] as DiffLine["kind"], text }
  })
}

describe("wordMarks and splitRows on random input", () => {
  test("marks sit only on changed lines and inside their text", () => {
    const next = seeded(23)
    for (let run = 0; run < 300; run++) {
      const lines = randomLines(next, Math.floor(next() * 14), ["context", "remove", "add"])
      for (const [index, ranges] of wordMarks(lines, { minShared: 0 })) {
        const line = lines[index]
        expect(line?.kind === "remove" || line?.kind === "add").toBe(true)
        expectRanges(line?.text ?? "", ranges)
      }
    }
  })

  test("split rows keep every line once per side, in order, and skip unknown kinds", () => {
    const next = seeded(29)
    for (let run = 0; run < 300; run++) {
      const lines = randomLines(next, Math.floor(next() * 14), ["context", "remove", "add", "hunk"])
      const rows = splitRows(lines)
      const left = rows.flatMap((row) => (row.left ? [row.left.index] : []))
      const right = rows.flatMap((row) => (row.right ? [row.right.index] : []))
      const known = (kinds: readonly string[]) =>
        lines.flatMap((line, index) => (kinds.includes(line.kind) ? [index] : []))
      expect(left).toEqual(known(["context", "remove"]))
      expect(right).toEqual(known(["context", "add"]))
      for (const row of rows) {
        expect(row.left?.line.kind === "add").toBe(false)
        expect(row.right?.line.kind === "remove").toBe(false)
      }
    }
  })

  test("a line of an unknown kind does not hang the split", () => {
    const lines = [
      { kind: "hunk", text: "@@" },
      { kind: "context", text: "a", oldNumber: 1, newNumber: 1 },
    ] as unknown as DiffLine[]
    expect(splitRows(lines).map((row) => [row.left?.index, row.right?.index])).toEqual([[1, 1]])
  })
})

const dense = (seed: number) => Array.from({ length: 199 }, (_, i) => String((i * seed) % 97)).join(",")

describe("wordMarks budget", () => {
  test("hostile pairs stop at the total budget and stay fast", () => {
    const lines: DiffLine[] = []
    for (let pair = 0; pair < 500; pair++) lines.push({ kind: "remove", text: dense(3 + pair) })
    for (let pair = 0; pair < 500; pair++) lines.push({ kind: "add", text: dense(5 + pair) })
    const start = performance.now()
    const marks = wordMarks(lines, { minShared: 0 })
    expect(performance.now() - start).toBeLessThan(500)
    expect(marks.size).toBeGreaterThan(0)
    expect(marks.size).toBeLessThan(1000)
  })

  test("the budget counts token cells, so small pairs all get marks", () => {
    const lines: DiffLine[] = []
    for (let pair = 0; pair < 200; pair++) lines.push({ kind: "remove", text: `let a${pair} = 1` })
    for (let pair = 0; pair < 200; pair++) lines.push({ kind: "add", text: `let a${pair} = 2` })
    expect(wordMarks(lines).size).toBe(400)
    expect(wordMarks(lines, { maxCells: 0 }).size).toBe(0)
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
