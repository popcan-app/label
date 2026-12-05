import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { JsonViewer, treeKeyAction } from "../data-display/json-viewer"
import { cellCopyText } from "./cell-copy"
import { columnWidth, makeTimeFormatter, type CellValue, type DataColumn } from "./cells"
import { clampWidth, resizeByDrag, resizeByKey, resolveWidths, withWidth } from "./column-resize"
import { DataDropTarget } from "./data-drop-target"
import { columnWidthItems, DataGrid } from "./data-grid"
import { ValueViewer } from "./value-viewer"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const utc = makeTimeFormatter("UTC")
const hostile = "<img src=x onerror=alert(1)>‮gpj.exe"

const columns: DataColumn[] = [
  { name: "id", type: "integer" },
  { name: "title", type: "text" },
  { name: "at", type: "time" },
  { name: "active", type: "bool" },
  { name: "meta", type: "json" },
  { name: "banner", type: "blob" },
]

const rows: CellValue[][] = [
  [1, "Bread", 1765065600, 1, '{"tier":"gold"}', { type: "blob", size: 10 }],
  [2, null, null, 0, null, null],
]

describe("column widths", () => {
  test("resolveWidths falls back to the type width and clamps", () => {
    expect(resolveWidths(columns.slice(0, 3), [10, undefined, 5000])).toEqual([48, 200, 800])
    expect(resolveWidths(columns.slice(0, 2), undefined, { min: 60, max: 150 })).toEqual([96, 150])
  })

  test("clampWidth survives nonsense", () => {
    expect(clampWidth(Number.NaN)).toBe(48)
    expect(clampWidth(100, { min: 200, max: 100 })).toBe(200)
  })

  test("resizeByKey steps, jumps and flips for right-to-left", () => {
    expect(resizeByKey(100, { key: "ArrowRight" })).toBe(108)
    expect(resizeByKey(100, { key: "ArrowLeft", shiftKey: true })).toBe(48)
    expect(resizeByKey(100, { key: "ArrowLeft", rtl: true })).toBe(108)
    expect(resizeByKey(100, { key: "Home" }, { min: 60, max: 300 })).toBe(60)
    expect(resizeByKey(100, { key: "End" }, { min: 60, max: 300 })).toBe(300)
    expect(resizeByKey(100, { key: "Enter" })).toBeNull()
  })

  test("resizeByDrag follows the pointer and mirrors in right-to-left", () => {
    expect(resizeByDrag(100, 10, 50, false)).toBe(140)
    expect(resizeByDrag(100, 10, 50, true)).toBe(60)
    expect(resizeByDrag(100, 0, -1e9, false)).toBe(48)
  })

  test("withWidth replaces one column", () => {
    expect(withWidth([1, 2, 3], 1, 9)).toEqual([1, 9, 3])
  })
})

describe("cellCopyText", () => {
  test.each([
    [null, 1, "readable", ""],
    ["Bread", 1, "readable", "Bread"],
    [1765065600, 2, "stored", "1765065600"],
    [1, 3, "readable", "true"],
    [1, 3, "stored", "1"],
    [true, 3, "stored", "1"],
    [Number.NaN, 0, "readable", "NaN"],
  ] as const)("%j in column %d (%s) copies %j", (value, col, values, expected) => {
    const column = columns[col]
    if (!column) throw new Error("missing column")
    expect(cellCopyText(value, column, utc, values)).toBe(expected)
  })

  test("readable time copies the shown time", () => {
    const column = columns[2]
    if (!column) throw new Error("missing column")
    expect(cellCopyText(1765065600, column, utc)).toMatch(/2025/)
  })

  test("blobs are not copied as text and long text is capped", () => {
    const banner = columns[5]
    const title = columns[1]
    if (!banner || !title) throw new Error("missing column")
    expect(cellCopyText({ type: "blob", size: 3 }, banner, utc)).toBeNull()
    expect(cellCopyText("x".repeat(200_000), title, utc)?.length).toBe(100_000)
  })
})

describe("DataGrid resize and copy", () => {
  test("renders keyboard separators with their values", () => {
    const markup = html(
      <DataGrid
        label="rows"
        columns={columns}
        rows={rows}
        resizable
        columnWidths={[64]}
        minColumnWidth={56}
        maxColumnWidth={400}
      />,
    )
    expect(markup.match(/role="separator"/g)?.length).toBe(columns.length)
    expect(markup).toContain('aria-valuenow="64"')
    expect(markup).toContain('aria-valuemin="56"')
    expect(markup).toContain('aria-valuemax="400"')
    expect(markup).toContain('aria-label="Resize title"')
    expect(markup).toContain("width:64px")
  })

  test("offers a one-click width menu per column as an alternative to dragging", () => {
    const markup = html(<DataGrid label="rows" columns={columns} rows={rows} resizable />)
    expect(markup.match(/data-slot="data-grid-column-menu"/g)?.length).toBe(columns.length)
    expect(markup).toContain('aria-label="Column title"')
    const labels = { wider: "Wider", narrower: "Narrower", reset: "Reset width" }
    const limits = { min: 48, max: 200 }
    expect(columnWidthItems(100, { name: "a", type: "text" }, limits, labels).map((item) => item.width)).toEqual([
      164,
      48,
      clampWidth(columnWidth({ type: "text" }), limits),
    ])
    expect(columnWidthItems(200, { name: "a", type: "text" }, limits, labels)[0]?.disabled).toBe(true)
  })

  test("has no separators unless resizable", () => {
    expect(html(<DataGrid label="rows" columns={columns} rows={rows} />)).not.toContain('role="separator"')
  })

  test("offers a copy button that is disabled for blobs", () => {
    const text = html(<DataGrid label="rows" columns={columns} rows={rows} onCopyCell={() => {}} />)
    expect(text).toContain('data-slot="copy-button"')
    expect(text).toContain('aria-keyshortcuts="Control+C Meta+C"')
    const blob = html(
      <DataGrid label="rows" columns={columns} rows={rows} onCopyCell={() => {}} activeCell={{ row: 0, col: 5 }} />,
    )
    expect(blob).toMatch(/data-slot="copy-button"[^>]*disabled=""/)
  })

  test("escapes hostile column names in separator labels", () => {
    const markup = html(<DataGrid label="rows" columns={[{ name: hostile, type: "text" }]} rows={[]} resizable />)
    expect(markup).not.toContain("<img src=x")
  })
})

describe("ValueViewer JSON tree", () => {
  const meta: DataColumn = { name: "meta", type: "json" }

  test("shows a WAI-ARIA tree by default with a text toggle", () => {
    const markup = html(<ValueViewer column={meta} value='{"tier":"gold","tags":["a","b"]}' />)
    expect(markup).toContain('role="tree"')
    expect(markup).toContain('role="treeitem"')
    expect(markup).toContain('aria-level="2"')
    expect(markup).toContain('aria-label="Show JSON as"')
    expect(markup).not.toContain('data-slot="value-viewer-json"')
  })

  test("shows text when asked and for invalid JSON", () => {
    expect(html(<ValueViewer column={meta} value='{"a":1}' jsonView="text" />)).toContain(
      'data-slot="value-viewer-json"',
    )
    const invalid = html(<ValueViewer column={meta} value='{"a":' />)
    expect(invalid).not.toContain('role="tree"')
    expect(invalid).toContain("Not valid JSON")
  })

  test("bounds depth and nodes", () => {
    const deep = JSON.stringify({ a: { b: { c: { d: { e: 1 } } } } })
    const markup = html(<ValueViewer column={meta} value={deep} jsonMaxDepth={2} />)
    expect(markup).not.toContain("&quot;e&quot;")
    const wide = JSON.stringify(Array.from({ length: 500 }, (_, i) => i))
    const capped = html(<ValueViewer column={meta} value={wide} jsonMaxNodes={50} jsonPageSize={100} />)
    expect(capped).toContain("more items not shown")
  })

  test("escapes hostile keys and values in the tree", () => {
    const markup = html(<ValueViewer column={meta} value={JSON.stringify({ [hostile]: hostile })} />)
    expect(markup).not.toContain("<img src=x")
  })
})

describe("JsonViewer tree keys", () => {
  const items = [
    { level: 1, expanded: true },
    { level: 2 },
    { level: 2, expanded: false },
    { level: 2, expanded: true },
    { level: 3 },
  ]

  test.each([
    [0, "ArrowDown", { kind: "focus", index: 1 }],
    [4, "ArrowDown", null],
    [1, "ArrowUp", { kind: "focus", index: 0 }],
    [3, "Home", { kind: "focus", index: 0 }],
    [0, "End", { kind: "focus", index: 4 }],
    [2, "ArrowRight", { kind: "expand" }],
    [3, "ArrowRight", { kind: "focus", index: 4 }],
    [1, "ArrowRight", null],
    [3, "ArrowLeft", { kind: "collapse" }],
    [4, "ArrowLeft", { kind: "focus", index: 3 }],
    [1, "ArrowLeft", { kind: "focus", index: 0 }],
    [0, "ArrowLeft", { kind: "collapse" }],
    [2, "Enter", { kind: "activate" }],
    [2, "x", null],
    [9, "ArrowDown", null],
  ] as const)("item %d with %s", (index, key, action) => {
    expect(treeKeyAction(items, index, key)).toEqual(action)
  })

  test("roving tabindex starts on the root", () => {
    const markup = html(<JsonViewer label="Value" value={{ a: 1 }} />)
    expect(markup.match(/tabindex="0"/g)?.length).toBe(1)
    expect(markup).toMatch(/role="treeitem"[^>]*aria-level="1"[^>]*tabindex="0"/)
  })
})

describe("DataDropTarget", () => {
  test("renders its children and no overlay at rest", () => {
    const markup = html(
      <DataDropTarget onFiles={() => {}} title={hostile}>
        <p>Grid</p>
      </DataDropTarget>,
    )
    expect(markup).toContain('data-slot="data-drop-target"')
    expect(markup).toContain("<p>Grid</p>")
    expect(markup).not.toContain("data-drop-target-overlay")
    expect(markup).toMatch(/data-slot="data-drop-target-live" aria-live="assertive"[^>]*><\/div>/)
  })

  test("over shows the overlay without a drag", () => {
    const markup = html(
      <DataDropTarget onFiles={() => {}} title="Drop it" over>
        <p>Grid</p>
      </DataDropTarget>,
    )
    expect(markup).toContain('data-slot="data-drop-target-overlay"')
    expect(markup).toContain("Drop it")
  })

  test("a rejected drop shows the error with a dismiss action", () => {
    const markup = html(
      <DataDropTarget onFiles={() => {}} error={hostile} onDismissError={() => {}}>
        <p>Grid</p>
      </DataDropTarget>,
    )
    expect(markup).not.toContain('role="alert"')
    expect(markup.match(/aria-live=/g)?.length).toBe(1)
    expect(markup).toMatch(/aria-live="assertive"[^>]*><div data-slot="data-drop-target-error"/)
    expect(markup).toContain('aria-label="Dismiss"')
    expect(markup).not.toContain("<img")
  })
})
