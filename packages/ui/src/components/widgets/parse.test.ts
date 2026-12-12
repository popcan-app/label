import { describe, expect, test } from "bun:test"
import {
  maxBlocks,
  maxChartBars,
  maxChartPoints,
  maxChartSeries,
  maxErrors,
  maxIdLength,
  maxLabelLength,
  maxListItems,
  maxRowDepth,
  maxTextLength,
  parseWalletPass,
  parseWidget,
  safeImageUrl,
  widgetBlockAt,
  type WidgetParseResult,
} from "./parse"
import type { WidgetBlock, WidgetDefinition } from "./schema"

const base = { version: 1, id: "w-1", title: "Points" }

function widget(blocks: unknown[], extra: Record<string, unknown> = {}) {
  return { ...base, ...extra, blocks }
}

function value<T>(result: WidgetParseResult<T>): T {
  if (!result.ok) throw new Error(`parse failed: ${JSON.stringify(result.errors)}`)
  return result.value
}

function widgetWith(src: string) {
  return { ...base, blocks: [{ type: "image", src, alt: "x" }] }
}

function codes(result: WidgetParseResult<unknown>): string[] {
  return result.errors.map((error) => `${error.path}:${error.code}`)
}

describe("parseWidget root", () => {
  test.each([
    ["null", null, ":not_object"],
    ["array", [], ":not_object"],
    ["string", "widget", ":not_object"],
    ["no version", { id: "w", title: "T" }, "version:required"],
    ["future version", { ...base, version: 2 }, "version:version"],
    ["string version", { ...base, version: "1" }, "version:version"],
    ["no id", { version: 1, title: "T" }, "id:required"],
    ["id with spaces", { ...base, id: "a b" }, "id:invalid"],
    ["long id", { ...base, id: "x".repeat(maxIdLength + 1) }, "id:too_long"],
    ["no title", { version: 1, id: "w" }, "title:required"],
    ["blank title", { ...base, title: "  ‮ " }, "title:required"],
  ])("%s fails", (_, input, code) => {
    const result = parseWidget(input)
    expect(result.ok).toBe(false)
    expect(codes(result)).toContain(code)
  })

  test("minimal widget gets empty blocks", () => {
    expect(value(parseWidget(base))).toEqual({ version: 1, id: "w-1", title: "Points", blocks: [] })
  })

  test("bad optional root fields are dropped with errors", () => {
    const result = parseWidget({ ...base, accent: "scarlet", tone: 3, size: "xl", flush: "yes", updatedAt: -1 })
    const out = value(result)
    expect(out.accent).toBeUndefined()
    expect(out.tone).toBeUndefined()
    expect(out.size).toBeUndefined()
    expect(out.flush).toBeUndefined()
    expect(out.updatedAt).toBeUndefined()
    expect(codes(result)).toEqual(["accent:enum", "tone:type", "size:enum", "flush:type", "updatedAt:range"])
  })

  test("unknown keys are ignored, never copied", () => {
    const out = value(parseWidget({ ...base, html: "<b>x</b>", onClick: "alert(1)" }))
    expect(Object.keys(out).toSorted()).toEqual(["blocks", "id", "title", "version"])
  })
})

describe("parseWidget blocks", () => {
  test.each<[string, unknown, WidgetBlock]>([
    ["text", { type: "text", text: "Hi" }, { type: "text", text: "Hi" }],
    ["stat", { type: "stat", value: "1", unit: "pts" }, { type: "stat", value: "1", unit: "pts" }],
    [
      "progress",
      { type: "progress", value: 3, max: 4, label: "Goals" },
      { type: "progress", value: 3, max: 4, label: "Goals" },
    ],
    [
      "tier",
      { type: "tier", name: "Gold", value: 1, label: "To platinum" },
      { type: "tier", name: "Gold", value: 1, label: "To platinum" },
    ],
    ["list", { type: "list", items: [] }, { type: "list", items: [] }],
    [
      "chart",
      { type: "chart", kind: "bar", values: [1, 2], label: "C" },
      { type: "chart", kind: "bar", values: [1, 2], label: "C" },
    ],
    [
      "qr",
      { type: "code", kind: "qr", modules: ["10", "01"], label: "Q" },
      { type: "code", kind: "qr", modules: ["10", "01"], label: "Q" },
    ],
    [
      "barcode",
      { type: "code", kind: "barcode", bars: [1, 2, 1], label: "B" },
      { type: "code", kind: "barcode", bars: [1, 2, 1], label: "B" },
    ],
    [
      "image",
      { type: "image", src: "https://cdn.example.com/a.png", alt: "" },
      { type: "image", src: "https://cdn.example.com/a.png", alt: "" },
    ],
    ["button", { type: "button", label: "Go", action: "go" }, { type: "button", label: "Go", action: "go" }],
    ["row", { type: "row", blocks: [{ type: "divider" }] }, { type: "row", blocks: [{ type: "divider" }] }],
    ["divider", { type: "divider" }, { type: "divider" }],
    ["updated", { type: "updated", at: 5 }, { type: "updated", at: 5 }],
    ["caption", { type: "caption", title: "T" }, { type: "caption", title: "T" }],
    ["ring", { type: "ring", value: 5, label: "R" }, { type: "ring", value: 5, label: "R" }],
    [
      "cta",
      { type: "cta", icon: "camera", text: "Scan", label: "Go", action: "scan" },
      { type: "cta", icon: "camera", text: "Scan", label: "Go", action: "scan" },
    ],
    [
      "shortcuts",
      { type: "shortcuts", items: [{ id: "a", label: "A", icon: "play", action: "run-a" }] },
      { type: "shortcuts", items: [{ id: "a", label: "A", icon: "play", action: "run-a" }] },
    ],
    [
      "gallery",
      { type: "gallery", items: [{ id: "a", label: "A", src: "/media/a.png" }] },
      { type: "gallery", items: [{ id: "a", label: "A", src: "/media/a.png" }] },
    ],
    [
      "wallet",
      { type: "wallet", pass: { id: "p", name: "Card" } },
      { type: "wallet", pass: { id: "p", name: "Card" } },
    ],
  ])("%s parses", (_, input, expected) => {
    const result = parseWidget(widget([input]))
    expect(result.errors).toEqual([])
    expect(value(result).blocks).toEqual([expected])
  })

  test.each<[string, unknown, string]>([
    ["unknown type", { type: "marquee" }, "blocks.0.type:unknown_type"],
    ["missing type", { text: "x" }, "blocks.0.type:required"],
    ["numeric type", { type: 1 }, "blocks.0.type:type"],
    ["not an object", "text", "blocks.0:type"],
    ["text without text", { type: "text" }, "blocks.0.text:required"],
    ["stat with number value", { type: "stat", value: 5 }, "blocks.0.value:type"],
    ["progress NaN", { type: "progress", value: Number.NaN, label: "x" }, "blocks.0.value:range"],
    ["progress Infinity", { type: "progress", value: Infinity, label: "x" }, "blocks.0.value:range"],
    ["chart kind", { type: "chart", kind: "pie", values: [], label: "x" }, "blocks.0.kind:enum"],
    ["qr bad cell", { type: "code", kind: "qr", modules: ["102"], label: "x" }, "blocks.0.modules.0:invalid"],
    [
      "qr row too long",
      { type: "code", kind: "qr", modules: ["1".repeat(178)], label: "x" },
      "blocks.0.modules.0:too_long",
    ],
    ["javascript url", { type: "image", src: "javascript:alert(1)", alt: "x" }, "blocks.0.src:url"],
    ["svg data url", { type: "image", src: "data:image/svg+xml,<svg/>", alt: "x" }, "blocks.0.src:url"],
    ["http url", { type: "image", src: "http://example.com/a.png", alt: "x" }, "blocks.0.src:url"],
    ["protocol relative", { type: "image", src: "//example.com/a.png", alt: "x" }, "blocks.0.src:url"],
    ["button without action", { type: "button", label: "Go" }, "blocks.0.action:required"],
    ["updated without anything", { type: "updated" }, "blocks.0:dropped"],
    ["cta bad icon", { type: "cta", icon: "skull", text: "t", label: "l", action: "a" }, "blocks.0.icon:enum"],
    ["wallet without pass", { type: "wallet" }, "blocks.0.pass:required"],
  ])("%s is dropped", (_, input, code) => {
    const result = parseWidget(widget([input, { type: "divider" }]))
    expect(value(result).blocks).toEqual([{ type: "divider" }])
    expect(codes(result)).toContain(code)
    expect(codes(result)).toContain("blocks.0:dropped")
  })

  test("data image urls of raster types pass", () => {
    for (const kind of ["png", "jpeg", "webp", "gif"]) {
      expect(safeImageUrl(`data:image/${kind};base64,AAAA`)).toBe(`data:image/${kind};base64,AAAA`)
      expect(safeImageUrl(`DATA:IMAGE/${kind.toUpperCase()};base64,AAAA`)).toBeDefined()
    }
    expect(safeImageUrl("https://user:pw@example.com/a.png")).toBeUndefined()
    expect(safeImageUrl("https://example.com/a b.png")).toBeUndefined()
    expect(safeImageUrl("/media/a\\b.png")).toBeUndefined()
    expect(safeImageUrl("vbscript:x")).toBeUndefined()
    expect(safeImageUrl("")).toBeUndefined()
  })

  test("same-origin paths pass only under the image prefix", () => {
    expect(safeImageUrl("/media/shots/a.png")).toBe("/media/shots/a.png")
    expect(safeImageUrl("/media/a%20b.png")).toBe("/media/a%20b.png")
    for (const attack of [
      "/api/logout",
      "/./api/logout",
      "/%2e%2e/api",
      "/media/../api/logout",
      "/media/%2e%2e/api",
      "/media/%2E%2E/api",
      "/media/./a.png",
      "/media/..%2fapi",
      "/media/a%5c..",
      "/media",
      "/media/",
      "//example.com/a.png",
    ]) {
      expect(safeImageUrl(attack)).toBeUndefined()
    }
    expect(safeImageUrl("/files/a.png", "/files/")).toBe("/files/a.png")
    expect(safeImageUrl("/files/a.png", "files/")).toBeUndefined()
    expect(safeImageUrl("/files/a.png", "/")).toBe("/files/a.png")
    expect(codes(parseWidget(widgetWith("/api/logout")))).toContain("blocks.0.src:url")
    expect(value(parseWidget(widgetWith("/files/a.png"), { imagePathPrefix: "/files/" })).blocks).toHaveLength(1)
  })

  test("rows nest only to the depth cap", () => {
    let block: unknown = { type: "text", text: "deep" }
    for (let level = 0; level < maxRowDepth + 2; level += 1) block = { type: "row", blocks: [block] }
    const result = parseWidget(widget([block]))
    expect(codes(result).some((code) => code.endsWith(":too_deep"))).toBe(true)
    let depth = 0
    let current: WidgetBlock | undefined = value(result).blocks[0]
    while (current?.type === "row") {
      depth += 1
      current = current.blocks[0]
    }
    expect(depth).toBeLessThanOrEqual(maxRowDepth)
  })

  test("total blocks are capped across rows", () => {
    const rows = Array.from({ length: 10 }, () => ({
      type: "row",
      blocks: Array.from({ length: 20 }, () => ({ type: "divider" })),
    }))
    const result = parseWidget(widget(rows))
    expect(countBlocks(value(result).blocks)).toBeLessThanOrEqual(maxBlocks)
    expect(codes(result).some((code) => code.endsWith(":too_many_blocks"))).toBe(true)
  })

  test("lists, chart points and strings are capped", () => {
    const result = parseWidget(
      widget([
        { type: "list", items: Array.from({ length: 500 }, (_, i) => ({ id: `i${i}`, title: "x" })) },
        { type: "chart", kind: "line", values: Array.from({ length: 5000 }, (_, i) => i), label: "c" },
        { type: "text", text: "y".repeat(maxTextLength * 3) },
        { type: "stat", value: "z".repeat(maxLabelLength * 3) },
      ]),
    )
    const [list, chart, text, stat] = value(result).blocks
    expect(list?.type === "list" && list.items.length).toBe(maxListItems)
    expect(chart?.type === "chart" && chart.kind !== "stacked-bar" && chart.values.length).toBe(maxChartPoints)
    expect(text?.type === "text" && text.text.length).toBe(maxTextLength)
    expect(stat?.type === "stat" && stat.value.length).toBe(maxLabelLength)
    expect(codes(result)).toEqual([
      "blocks.0.items:too_many",
      "blocks.1.values:too_many",
      "blocks.2.text:too_long",
      "blocks.3.value:too_long",
    ])
  })

  test("stacked bar series keep their alignment, drop duplicates and are capped", () => {
    const result = parseWidget(
      widget([
        {
          type: "chart",
          kind: "stacked-bar",
          label: "Spend",
          series: [
            { id: "a", label: "A", tone: "agent", values: [1, -2, "x", Number.POSITIVE_INFINITY, 5] },
            { id: "a", label: "Again", values: [1] },
            { id: "b", label: "B", tone: "scarlet", values: Array.from({ length: 500 }, () => 1) },
            ...Array.from({ length: 20 }, (_, i) => ({ id: `s${i}`, label: "S", values: [1] })),
          ],
        },
      ]),
    )
    const [chart] = value(result).blocks
    if (chart?.type !== "chart" || chart.kind !== "stacked-bar") throw new Error("no stacked chart")
    expect(chart.series[0]?.values).toEqual([1, 0, 0, 0, 5])
    expect(chart.series.map((s) => s.id).slice(0, 2)).toEqual(["a", "b"])
    expect(chart.series[1]?.tone).toBeUndefined()
    expect(chart.series[1]?.values).toHaveLength(maxChartBars)
    expect(chart.series.length).toBeLessThanOrEqual(maxChartSeries)
    expect(codes(result)).toEqual([
      "blocks.0.series:too_many",
      "blocks.0.series.0.values:range",
      "blocks.0.series.1:duplicate",
      "blocks.0.series.2.values:too_many",
      "blocks.0.series.2.tone:enum",
    ])
  })

  test("list item images keep safe URLs only", () => {
    const result = parseWidget(
      widget([
        {
          type: "list",
          items: [
            { id: "a", title: "Milk", image: "/media/abc" },
            { id: "b", title: "Bread", image: "javascript:alert(1)" },
          ],
        },
      ]),
    )
    const [list] = value(result).blocks
    expect(list?.type === "list" && list.items.map((item) => item.image)).toEqual(["/media/abc", undefined])
    expect(codes(result)).toEqual(["blocks.0.items.1.image:url"])
  })

  test("a stacked bar chart without series is dropped", () => {
    const result = parseWidget(widget([{ type: "chart", kind: "stacked-bar", label: "Spend", series: [] }]))
    expect(value(result).blocks).toEqual([])
    expect(codes(result)).toEqual(["blocks.0.series:required", "blocks.0:dropped"])
  })

  test("duplicate item ids and reserved field names are dropped", () => {
    const result = parseWidget(
      widget([
        {
          type: "list",
          items: [
            { id: "a", title: "1" },
            { id: "a", title: "2" },
          ],
        },
        {
          type: "button",
          label: "Go",
          action: "go",
          fields: [
            { kind: "text", name: "__proto__", label: "x" },
            { kind: "text", name: "note", label: "Note" },
            { kind: "text", name: "note", label: "Again" },
            { kind: "select", name: "pick", label: "Pick", options: [] },
          ],
        },
      ]),
    )
    const [list, button] = value(result).blocks
    expect(list?.type === "list" && list.items.map((item) => item.title)).toEqual(["1"])
    expect(button?.type === "button" && button.fields?.map((field) => field.name)).toEqual(["note"])
    expect(codes(result)).toEqual(
      expect.arrayContaining([
        "blocks.0.items.1:duplicate",
        "blocks.1.fields.0.name:reserved",
        "blocks.1.fields.2:duplicate",
        "blocks.1.fields.3.options:required",
      ]),
    )
  })

  test("bidi and control characters are stripped from text", () => {
    const out = value(parseWidget(widget([{ type: "text", text: "a‮b\u0000c⁦d‏e\n" }])))
    expect(out.blocks[0]).toEqual({ type: "text", text: "abcde" })
  })

  test("a throwing getter drops only its block", () => {
    const hostile = {
      type: "text",
      get text(): string {
        throw new Error("boom")
      },
    }
    const result = parseWidget(widget([hostile, { type: "divider" }]))
    expect(value(result).blocks).toEqual([{ type: "divider" }])
    expect(codes(result)).toContain("blocks.0:internal")
  })

  test("a throwing root never escapes", () => {
    const root = new Proxy(
      {},
      {
        getOwnPropertyDescriptor() {
          throw new Error("boom")
        },
      },
    )
    expect(parseWidget(root)).toEqual({ ok: false, errors: [{ path: "", code: "internal" }] })
  })
})

describe("parseWalletPass", () => {
  test("parses a full pass", () => {
    const result = parseWalletPass({
      version: 1,
      id: "p",
      name: "Card",
      color: "green",
      stamps: { have: 3, of: 10, label: "3 of 10" },
      meter: { value: 5, max: 10, label: "Left", tone: "ok" },
      code: { kind: "barcode", bars: [1, 1], label: "Code" },
    })
    expect(result.errors).toEqual([])
    expect(value(result).stamps).toEqual({ have: 3, of: 10, label: "3 of 10" })
  })

  test.each<[string, unknown, string]>([
    ["no version", { id: "p", name: "n" }, "version:required"],
    ["no name", { version: 1, id: "p" }, "name:required"],
    ["not object", 5, ":not_object"],
  ])("%s fails", (_, input, code) => {
    const result = parseWalletPass(input)
    expect(result.ok).toBe(false)
    expect(codes(result)).toContain(code)
  })

  test("bad parts are dropped, the pass survives", () => {
    const result = parseWalletPass({
      version: 1,
      id: "p",
      name: "Card",
      color: "lime",
      stamps: { have: 3, of: 500, label: "x" },
      code: { kind: "qr", modules: ["2"], label: "x" },
    })
    const out = value(result)
    expect(out.color).toBeUndefined()
    expect(out.stamps).toBeUndefined()
    expect(out.code).toBeUndefined()
    expect(codes(result)).toEqual(
      expect.arrayContaining(["color:enum", "stamps.of:range", "stamps:dropped", "code.modules.0:invalid"]),
    )
  })
})

describe("widgetBlockAt", () => {
  const def = value(
    parseWidget(
      widget([{ type: "divider" }, { type: "row", blocks: [{ type: "button", label: "Go", action: "go" }] }]),
    ),
  )
  test.each<[string, string | undefined]>([
    ["blocks.0", "divider"],
    ["blocks.1", "row"],
    ["blocks.1.blocks.0", "button"],
    ["blocks.0.blocks.0", undefined],
    ["blocks.9", undefined],
    ["blocks.-1", undefined],
    ["blocks.x", undefined],
    ["", undefined],
    ["__proto__.0", undefined],
  ])("%s", (path, type) => {
    expect<string | undefined>(widgetBlockAt(def, path)?.type).toBe(type)
  })
})

function countBlocks(blocks: readonly WidgetBlock[]): number {
  return blocks.reduce((sum, block) => sum + 1 + (block.type === "row" ? countBlocks(block.blocks) : 0), 0)
}

function lcg(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (Math.imul(state, 1_664_525) + 1_013_904_223) >>> 0
    return state / 0x1_0000_0000
  }
}

const hostileStrings = [
  "",
  " ",
  "‮gnp.exe",
  "⁦⁧⁨⁩",
  "\u0000\u0007\u001b[31m",
  "<script>alert(1)</script>",
  "javascript:alert(1)",
  "data:image/svg+xml,<svg onload=alert(1)>",
  "https://example.com/a.png",
  "/a.png",
  "\ud800",
  "x".repeat(70_000),
  "__proto__",
  "constructor",
  "prototype",
  "text",
  "row",
  "qr",
  "barcode",
  "star",
  "ok",
]
const hostileNumbers = [0, -1, 1, 1e308, -1e308, Number.NaN, Infinity, -Infinity, 0.5, 2 ** 53]
const keys = [
  "type",
  "text",
  "value",
  "label",
  "blocks",
  "items",
  "values",
  "modules",
  "bars",
  "src",
  "alt",
  "action",
  "fields",
  "pass",
  "kind",
  "id",
  "title",
  "name",
  "version",
  "__proto__",
  "constructor",
  "prototype",
]

function generate(next: () => number, depth: number): unknown {
  const pick = <T>(list: readonly T[]): T => list[Math.floor(next() * list.length)] as T
  const roll = next()
  if (depth > 6 || roll < 0.2) return pick(hostileStrings)
  if (roll < 0.3) return pick(hostileNumbers)
  if (roll < 0.35) return pick([true, false, null, undefined])
  if (roll < 0.55) {
    const length = depth === 0 && next() < 0.1 ? 300 : Math.floor(next() * (depth < 3 ? 6 : 3))
    return Array.from({ length }, () => generate(next, depth + 1))
  }
  const out: Record<string, unknown> = {}
  const count = Math.floor(next() * 7)
  for (let index = 0; index < count; index += 1) {
    Object.defineProperty(out, pick(keys), {
      value: generate(next, depth + 1),
      enumerable: true,
      configurable: true,
      writable: true,
    })
  }
  if (next() < 0.5) out.type = pick(["text", "row", "list", "chart", "code", "image", "wallet", "button", "x"])
  return out
}

function checkCaps(def: WidgetDefinition) {
  expect(countBlocks(def.blocks)).toBeLessThanOrEqual(maxBlocks)
  expect(def.title.length).toBeLessThanOrEqual(maxLabelLength)
  const visit = (blocks: readonly WidgetBlock[], depth: number) => {
    expect(depth).toBeLessThanOrEqual(maxRowDepth)
    for (const block of blocks) {
      if (block.type === "row") visit(block.blocks, depth + 1)
      if (block.type === "text") expect(block.text.length).toBeLessThanOrEqual(maxTextLength)
      if (block.type === "list") expect(block.items.length).toBeLessThanOrEqual(maxListItems)
      if (block.type === "chart" && block.kind === "stacked-bar") {
        expect(block.series.length).toBeLessThanOrEqual(maxChartSeries)
        for (const item of block.series) {
          expect(item.values.length).toBeLessThanOrEqual(maxChartBars)
          expect(item.values.every((v) => Number.isFinite(v) && v >= 0)).toBe(true)
        }
      } else if (block.type === "chart") {
        expect(block.values.length).toBeLessThanOrEqual(maxChartPoints)
        expect(block.values.every(Number.isFinite)).toBe(true)
      }
    }
  }
  visit(def.blocks, 0)
}

describe("hostile input", () => {
  test("seeded random documents never throw, respect caps and never pollute prototypes", () => {
    const next = lcg(20_261_205)
    for (let round = 0; round < 600; round += 1) {
      const blocks = Array.from({ length: Math.floor(next() * 12) }, () => generate(next, 0))
      const doc = round % 5 === 0 ? generate(next, 0) : { ...base, blocks, icon: generate(next, 3) }
      const result = parseWidget(doc)
      expect(result.errors.length).toBeLessThanOrEqual(maxErrors)
      for (const error of result.errors) {
        expect(error.path.length).toBeLessThan(200)
        expect(Object.keys(error).toSorted()).toEqual(["code", "path"])
      }
      if (result.ok) {
        checkCaps(result.value)
        expect(() => JSON.stringify(result.value)).not.toThrow()
      }
      const pass = parseWalletPass(round % 2 === 0 ? { version: 1, ...(generate(next, 1) as object) } : doc)
      expect(typeof pass.ok).toBe("boolean")
    }
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
    expect(Object.getPrototypeOf({})).toBe(Object.prototype)
  })

  test("JSON prototype keys stay data", () => {
    const doc = JSON.parse(
      '{"version":1,"id":"w","title":"T","__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":1}},"blocks":[{"type":"list","__proto__":{"polluted":1},"items":[{"id":"__proto__","title":"x","__proto__":{"admin":true}}]}]}',
    ) as unknown
    const out = value(parseWidget(doc))
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
    expect(Object.getPrototypeOf(out)).toBe(Object.prototype)
    expect(Object.hasOwn(out, "__proto__")).toBe(false)
    const [list] = out.blocks
    expect(list?.type === "list" && list.items[0]?.id).toBe("__proto__")
    expect(list?.type === "list" && Object.hasOwn(list.items[0] ?? {}, "admin")).toBe(false)
  })

  test("error messages carry paths and codes, never content", () => {
    const secret = "hunter2-secret-value"
    const result = parseWidget(
      widget([
        { type: secret },
        { type: "text", text: 5 },
        { type: "image", src: `javascript:${secret}`, alt: secret },
      ]),
    )
    expect(JSON.stringify(result.errors)).not.toContain(secret)
  })

  test("errors are capped", () => {
    const result = parseWidget(widget(Array.from({ length: 64 }, () => ({ type: "nope" }))))
    expect(result.errors.length).toBe(maxErrors)
  })
})
