import { describe, expect, test } from "bun:test"
import { isBranch, pathsToDepth, resolveFocusPath, toJsonTree, type JsonNode } from "./json-tree"

function branch(node: JsonNode) {
  if (!isBranch(node)) throw new Error("expected a branch")
  return node
}

describe("toJsonTree", () => {
  test.each([
    ["text", "string", "text"],
    [42, "number", "42"],
    [-0.5, "number", "-0.5"],
    [true, "boolean", "true"],
    [null, "null", "null"],
    [Number.NaN, "null", "null"],
    [undefined, "unsupported", "undefined"],
    [10n, "number", "10"],
  ])("scalar %p", (value, kind, text) => {
    expect(toJsonTree(value)).toMatchObject({ kind, text, path: "$", key: null })
  })

  test("objects keep key order and arrays index keys", () => {
    const root = branch(toJsonTree({ b: 1, a: [true, null] }))
    expect(root.kind).toBe("object")
    expect(root.children.map((child) => child.key)).toEqual(["b", "a"])
    const list = branch(root.children[1] as JsonNode)
    expect(list.kind).toBe("array")
    expect(list.children.map((child) => child.key)).toEqual(["0", "1"])
    expect(list.children.map((child) => child.path)).toEqual(["$.1.0", "$.1.1"])
  })

  test("caps children and reports what was left out", () => {
    const root = branch(
      toJsonTree(
        Array.from({ length: 10 }, (_, i) => i),
        { maxChildren: 3 },
      ),
    )
    expect(root.size).toBe(10)
    expect(root.children.length).toBe(3)
    expect(root.omitted).toBe(7)
  })

  test("caps depth", () => {
    const root = branch(toJsonTree({ a: { b: { c: 1 } } }, { maxDepth: 1 }))
    const inner = branch(root.children[0] as JsonNode)
    expect(inner.tooDeep).toBe(true)
    expect(inner.size).toBe(1)
    expect(inner.children).toEqual([])
  })

  test("caps the total number of nodes", () => {
    const wide = Object.fromEntries(
      Array.from({ length: 100 }, (_, i) => [`k${i}`, Array.from({ length: 100 }, () => 1)]),
    )
    let count = 0
    const walk = (node: JsonNode) => {
      count += 1
      if (isBranch(node)) for (const child of node.children) walk(child)
    }
    walk(toJsonTree(wide, { maxNodes: 300 }))
    expect(count).toBeLessThanOrEqual(300)
  })

  test("clips long strings", () => {
    expect(toJsonTree("x".repeat(100), { maxString: 10 })).toMatchObject({ text: "x".repeat(10), clipped: true })
  })

  test("a cycle is cut by the depth cap", () => {
    const cycle: Record<string, unknown> = {}
    cycle.self = cycle
    expect(() => toJsonTree(cycle, { maxDepth: 5 })).not.toThrow()
  })

  test("non-plain objects, throwing getters and proxies never crash", () => {
    expect(toJsonTree(new Map())).toMatchObject({ kind: "unsupported" })
    expect(toJsonTree(() => 1)).toMatchObject({ kind: "unsupported", text: "function" })
    const getter = Object.defineProperty({}, "boom", {
      enumerable: true,
      get() {
        throw new Error("no")
      },
    })
    expect(branch(toJsonTree(getter)).children[0]).toMatchObject({ kind: "unsupported", key: "boom" })
    const proxy = new Proxy(
      {},
      {
        ownKeys() {
          throw new Error("no")
        },
      },
    )
    expect(toJsonTree(proxy)).toMatchObject({ kind: "unsupported" })
  })

  test("hostile limits fall back to defaults", () => {
    expect(() => toJsonTree({ a: 1 }, { maxDepth: Number.NaN, maxChildren: -1, maxNodes: 0 })).not.toThrow()
  })

  test("keys that look like HTML stay plain strings", () => {
    const root = branch(toJsonTree({ "<img src=x>": "<script>" }))
    expect(root.children[0]).toMatchObject({ key: "<img src=x>", text: "<script>" })
  })
})

describe("pathsToDepth", () => {
  const tree = toJsonTree({ a: { b: { c: 1 } }, d: [1], e: 2 })

  test.each([
    [0, []],
    [1, ["$"]],
    [2, ["$", "$.0", "$.1"]],
    [9, ["$", "$.0", "$.0.0", "$.1"]],
  ])("depth %p", (depth, expected) => {
    expect(pathsToDepth(tree, depth)).toEqual(expected)
  })

  test("scalars have no paths", () => {
    expect(pathsToDepth(toJsonTree(1), 5)).toEqual([])
  })
})

const twoPerPage = (path: string) => (path ? 2 : 0)

describe("resolveFocusPath", () => {
  const tree = toJsonTree({ a: { b: { c: 1 } }, list: [1, 2, 3, 4, 5] }, { maxChildren: 4 })

  test.each([
    ["$.0.0.0", ["$", "$.0", "$.0.0"], "$.0.0.0"],
    ["$.0.0.0", ["$", "$.0"], "$.0.0"],
    ["$.0.0.0", ["$"], "$.0"],
    ["$.0.0.0", [], "$"],
    ["$.1.3", ["$", "$.1"], "$.1"],
    ["$.1.1", ["$", "$.1"], "$.1.1"],
    ["$.1#more", ["$", "$.1"], "$.1#more"],
    ["$.9", ["$"], "$"],
    ["elsewhere", ["$"], "$"],
  ])("%p with %p open is %p", (target, open, expected) => {
    expect(resolveFocusPath(tree, target, new Set(open), twoPerPage)).toBe(expected)
  })

  test("a loaded last page or a vanished note falls back to the branch", () => {
    const open = new Set(["$", "$.1"])
    expect(resolveFocusPath(tree, "$.1#more", open, () => 10)).toBe("$.1")
    expect(resolveFocusPath(tree, "$.1#omitted", open, () => 10)).toBe("$.1#omitted")
    expect(resolveFocusPath(tree, "$.1#omitted", open, () => 2)).toBe("$.1")
  })
})
