import { describe, expect, test } from "bun:test"
import {
  clampLine,
  countLines,
  lineAtOffset,
  lineMarks,
  problemCounts,
  sortProblems,
  type CodeProblem,
} from "./code-model"
import {
  fileTreeKeyAction,
  fileTreeMaxDepth,
  fileTreeTabStop,
  fileTreeTypeahead,
  flattenFileTree,
  toggleExpanded,
  type FileTreeNode,
} from "./file-tree-model"
import {
  aheadBehindText,
  baseName,
  fileExtension,
  formatRunDuration,
  keepFirst,
  keepLast,
  shortCommitHash,
} from "./skills-format"
import { gitPanelLabels } from "./git-panel"

const tree: FileTreeNode[] = [
  {
    id: "a",
    name: "alpha",
    kind: "folder",
    children: [
      { id: "a/one.ts", name: "one.ts", kind: "file", status: "modified" },
      { id: "a/two.ts", name: "two.ts", kind: "file" },
    ],
  },
  { id: "b", name: "beta", kind: "folder", children: [{ id: "b/three.ts", name: "three.ts", kind: "file" }] },
  { id: "c.ts", name: "c.ts", kind: "file" },
]

const ids = (expanded: string[]) => flattenFileTree(tree, new Set(expanded)).rows.map((row) => row.node.id)

describe("flattenFileTree", () => {
  test("shows children of expanded folders only, with levels and positions", () => {
    expect(ids([])).toEqual(["a", "b", "c.ts"])
    expect(ids(["a"])).toEqual(["a", "a/one.ts", "a/two.ts", "b", "c.ts"])
    const rows = flattenFileTree(tree, new Set(["a"])).rows
    expect(rows[1]).toMatchObject({ level: 2, parentId: "a", posinset: 1, setsize: 2 })
    expect(rows[0]).toMatchObject({ level: 1, parentId: null, expanded: true, setsize: 3 })
  })

  test("caps rows and counts the rest", () => {
    const flat = flattenFileTree(tree, new Set(["a", "b"]), 2)
    expect(flat.rows.length).toBe(2)
    expect(flat.hidden).toBe(4)
    for (const cap of [Number.NaN, -5, 0])
      expect(flattenFileTree(tree, new Set(), cap).rows.length).toBeLessThanOrEqual(3)
  })

  test("survives duplicate ids, cycles and deep nesting", () => {
    const loop: { id: string; name: string; kind: "folder"; children: FileTreeNode[] } = {
      id: "loop",
      name: "loop",
      kind: "folder",
      children: [],
    }
    loop.children.push(loop, { id: "loop", name: "dup", kind: "file" })
    expect(flattenFileTree([loop], new Set(["loop"])).rows.length).toBe(1)
    let deep: FileTreeNode = { id: "leaf", name: "leaf", kind: "file" }
    const open = new Set<string>()
    for (let index = 0; index < 100; index += 1) {
      deep = { id: `d${index}`, name: `d${index}`, kind: "folder", children: [deep] }
      open.add(`d${index}`)
    }
    expect(flattenFileTree([deep], open).rows.length).toBe(fileTreeMaxDepth)
  })
})

describe("fileTreeKeyAction", () => {
  const rows = flattenFileTree(tree, new Set(["a"])).rows
  const cases: [string, string, unknown][] = [
    ["a", "ArrowDown", { type: "focus", id: "a/one.ts" }],
    ["a", "ArrowUp", null],
    ["c.ts", "ArrowDown", null],
    ["a/two.ts", "Home", { type: "focus", id: "a" }],
    ["a", "End", { type: "focus", id: "c.ts" }],
    ["a", "ArrowRight", { type: "focus", id: "a/one.ts" }],
    ["b", "ArrowRight", { type: "expand", id: "b" }],
    ["a/one.ts", "ArrowRight", null],
    ["a", "ArrowLeft", { type: "collapse", id: "a" }],
    ["a/two.ts", "ArrowLeft", { type: "focus", id: "a" }],
    ["b", "ArrowLeft", null],
    ["a/one.ts", "Enter", { type: "activate", id: "a/one.ts" }],
    ["b", " ", { type: "activate", id: "b" }],
    ["a", "x", null],
    ["missing", "ArrowDown", null],
  ]
  test.each(cases)("%s + %p", (id, key, expected) => {
    expect(fileTreeKeyAction(rows, id, key)).toEqual(expected as never)
  })

  test("an expanded empty folder does not move focus on ArrowRight", () => {
    const empty: FileTreeNode[] = [{ id: "e", name: "e", kind: "folder", children: [] }, tree[2] as FileTreeNode]
    expect(fileTreeKeyAction(flattenFileTree(empty, new Set(["e"])).rows, "e", "ArrowRight")).toBeNull()
  })
})

describe("fileTreeTypeahead and tab stop", () => {
  const rows = flattenFileTree(tree, new Set(["a"])).rows
  test("finds the next name by its first character and wraps", () => {
    expect(fileTreeTypeahead(rows, "a", "t")).toBe("a/two.ts")
    expect(fileTreeTypeahead(rows, "c.ts", "A")).toBe("a")
    expect(fileTreeTypeahead(rows, "a", "z")).toBeNull()
    expect(fileTreeTypeahead(rows, "a", "Shift")).toBeNull()
    expect(fileTreeTypeahead(rows, "a", " ")).toBeNull()
  })

  test("tab stop prefers focus, then selection, then the first row", () => {
    expect(fileTreeTabStop(rows, "b", "a/one.ts")).toBe("b")
    expect(fileTreeTabStop(rows, "gone", "a/one.ts")).toBe("a/one.ts")
    expect(fileTreeTabStop(rows, null, "b/three.ts")).toBe("a")
    expect(fileTreeTabStop([], null)).toBeNull()
  })

  test("toggleExpanded adds and removes once", () => {
    expect(toggleExpanded(["a"], "a", true)).toEqual(["a"])
    expect(toggleExpanded(["a", "b"], "a", false)).toEqual(["b"])
  })
})

describe("code model", () => {
  test("counts lines across line endings", () => {
    const cases: [string, number][] = [
      ["", 1],
      ["a", 1],
      ["a\n", 2],
      ["a\r\nb", 2],
      ["a\rb\rc", 3],
      ["\n\n\n", 4],
    ]
    for (const [text, lines] of cases) expect(countLines(text)).toBe(lines)
  })

  test("finds the line of an offset and clamps hostile offsets", () => {
    const text = "one\ntwo\nthree"
    expect(lineAtOffset(text, 0)).toBe(1)
    expect(lineAtOffset(text, 4)).toBe(2)
    expect(lineAtOffset(text, 999)).toBe(3)
    expect(lineAtOffset(text, -3)).toBe(1)
    expect(lineAtOffset(text, Number.NaN)).toBe(1)
  })

  test("clampLine rejects lines outside the text", () => {
    expect(clampLine(2, 3)).toBe(2)
    expect(clampLine(2.7, 3)).toBe(2)
    for (const line of [0, 4, -1, Number.NaN, Number.POSITIVE_INFINITY, undefined])
      expect(clampLine(line, 3)).toBeNull()
  })

  const problems: CodeProblem[] = [
    { id: "1", line: 2, severity: "warning", message: "unused" },
    { id: "2", line: 2, severity: "error", message: "type" },
    { id: "3", line: 9, severity: "error", message: "outside" },
    { id: "4", line: 1, severity: "info", message: "<img src=x>" },
    { id: "5", line: Number.NaN, severity: "error", message: "nan" },
  ]

  test("lineMarks keeps the worst severity per line and drops lines outside the text", () => {
    expect(lineMarks(problems, 3)).toEqual([
      { line: 1, severity: "info", count: 1, messages: ["<img src=x>"] },
      { line: 2, severity: "error", count: 2, messages: ["unused", "type"] },
    ])
    const flood = Array.from({ length: 50 }, (_, index) => ({
      id: String(index),
      line: 1,
      severity: "error" as const,
      message: "m",
    }))
    expect(lineMarks(flood, 1, 3)[0]).toMatchObject({ count: 50, messages: ["m", "m", "m"] })
  })

  test("sortProblems orders errors first, then by place, and counts per severity", () => {
    expect(sortProblems(problems).map((problem) => problem.id)).toEqual(["2", "3", "5", "1", "4"])
    expect(problemCounts(problems)).toEqual({ error: 3, warning: 1, info: 1 })
    expect(problemCounts([])).toEqual({ error: 0, warning: 0, info: 0 })
  })
})

describe("skills format", () => {
  test("formatRunDuration", () => {
    const cases: [number | null | undefined, string][] = [
      [0, "0s"],
      [400, "<1s"],
      [58_000, "58s"],
      [72_000, "1m 12s"],
      [3_600_000 + 5 * 60_000, "1h 05m"],
      [-1, "—"],
      [Number.NaN, "—"],
      [Number.POSITIVE_INFINITY, "—"],
      [null, "—"],
      [undefined, "—"],
    ]
    for (const [ms, text] of cases) expect(formatRunDuration(ms)).toBe(text)
  })

  test("shortCommitHash keeps leading hex only", () => {
    expect(shortCommitHash("A1C9E2F0b7d")).toBe("a1c9e2f")
    expect(shortCommitHash("  a1c9e2f0  ", 4)).toBe("a1c9")
    expect(shortCommitHash("<script>")).toBe("—")
    expect(shortCommitHash("")).toBe("—")
    expect(shortCommitHash("abc‮def0000", 10)).toBe("abc")
    expect(shortCommitHash("a".repeat(100), Number.NaN)).toBe("aaaaaaa")
  })

  test("paths and extensions", () => {
    expect(baseName("greenleaf/login.ts")).toBe("login.ts")
    expect(baseName("folder/")).toBe("folder")
    expect(baseName("plain")).toBe("plain")
    expect(fileExtension("last-run.JSON")).toBe("json")
    expect(fileExtension(".env")).toBe("")
    expect(fileExtension("trailing.")).toBe("")
    expect(fileExtension(`x.${"y".repeat(100)}`)).toBe("yyyyyyyy")
  })

  test("keepFirst and keepLast cap lists", () => {
    expect(keepFirst([1, 2, 3], 2)).toEqual({ shown: [1, 2], hidden: 1 })
    expect(keepLast([1, 2, 3], 2)).toEqual({ shown: [2, 3], hidden: 1 })
    expect(keepLast([1, 2], 5)).toEqual({ shown: [1, 2], hidden: 0 })
    expect(keepFirst([1, 2], Number.NaN)).toEqual({ shown: [], hidden: 2 })
    expect(keepLast([1, 2], -1)).toEqual({ shown: [], hidden: 2 })
  })

  test("aheadBehindText", () => {
    expect(aheadBehindText(1, 0, gitPanelLabels)).toBe("1 ahead")
    expect(aheadBehindText(2, 3, gitPanelLabels)).toBe("2 ahead, 3 behind")
    expect(aheadBehindText(0, 0, gitPanelLabels)).toBe("up to date")
    expect(aheadBehindText(Number.NaN, -2, gitPanelLabels)).toBe("up to date")
  })
})
