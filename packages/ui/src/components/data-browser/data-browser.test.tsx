import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import type { CellValue, DataColumn } from "./cells"
import { DataGrid } from "./data-grid"
import { DatabaseStack } from "./database-stack"
import { FileTabs } from "./file-tabs"
import { SchemaCards } from "./schema-cards"
import { SqlConsole } from "./sql-console"
import { TableChips } from "./table-chips"
import { ValueViewer } from "./value-viewer"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)>"
const script = "<script>alert(1)</script>"
const previewNode = <i>img</i>

const columns: DataColumn[] = [
  { name: "id", type: "integer", declaredType: "INTEGER", primaryKey: true },
  { name: "title", type: "text", declaredType: "TEXT" },
  { name: "expires_at", type: "time", declaredType: "INTEGER" },
  { name: "meta", type: "json", declaredType: "TEXT" },
  { name: "banner", type: "blob", declaredType: "BLOB" },
]

const rows: CellValue[][] = [
  [101, "Double points", 1765065600, '{"tier":"gold"}', { type: "blob", size: 2150, mime: "image/png" }],
  [102, hostile, null, script, null],
]

describe("DataGrid", () => {
  test("is an ARIA grid with typed cells", () => {
    const markup = html(<DataGrid label="offers rows" columns={columns} rows={rows} total={1284} timeZone="UTC" />)
    expect(markup).toContain('data-slot="data-grid"')
    expect(markup).toContain('role="grid"')
    expect(markup).toContain('aria-label="offers rows"')
    expect(markup).toContain('aria-rowcount="1285"')
    expect(markup).toContain('aria-colcount="6"')
    expect(markup.match(/role="columnheader"/g)?.length).toBe(6)
    expect(markup.match(/role="gridcell"/g)?.length).toBe(10)
    expect(markup.match(/aria-selected="true"/g)?.length).toBe(1)
    expect(markup).toContain('data-kind="null"')
    expect(markup).toContain(">NULL<")
    expect(markup).toContain("BLOB · 2.1 KB")
    expect(markup).toContain(">BLOB<")
    expect(markup).toContain(">2.1 KB<")
    expect(markup).toContain("2025-12-07 00:00:00")
    expect(markup).toContain("Primary key")
    expect(markup).toContain("Rows 1–2 of 1,284")
  })

  test("stored values show the raw epoch and 0/1 booleans", () => {
    const flags: DataColumn[] = [
      { name: "expires_at", type: "time", declaredType: "INTEGER" },
      { name: "active", type: "bool", declaredType: "INTEGER" },
    ]
    const data: CellValue[][] = [[1765065600, 1]]
    const readable = html(<DataGrid label="t" columns={flags} rows={data} timeZone="UTC" />)
    expect(readable).toContain("2025-12-07 00:00:00")
    expect(readable).toContain(">true<")
    const stored = html(<DataGrid label="t" columns={flags} rows={data} timeZone="UTC" values="stored" />)
    expect(stored).toContain(">1765065600<")
    expect(stored).toContain('title="2025-12-07T00:00:00Z"')
    expect(stored).toContain(">1<")
    expect(stored).not.toContain(">true<")
  })

  test("points aria-activedescendant at the active cell when it is loaded", () => {
    const markup = html(<DataGrid label="t" columns={columns} rows={rows} total={2} activeCell={{ row: 1, col: 3 }} />)
    const id = markup.match(/aria-activedescendant="([^"]+)"/)?.[1]
    expect(id).toBeTruthy()
    expect(markup).toContain(`id="${id}" role="gridcell" aria-colindex="5" aria-selected="true"`)
  })

  test("drops aria-activedescendant when the active row is outside the slice", () => {
    const markup = html(
      <DataGrid label="t" columns={columns} rows={rows} offset={0} total={500} activeCell={{ row: 300, col: 0 }} />,
    )
    expect(markup).not.toContain("aria-activedescendant")
  })

  test("numbers align to the end and rows carry absolute indexes", () => {
    const markup = html(<DataGrid label="t" columns={columns} rows={rows} offset={200} total={1000} />)
    expect(markup).toContain('aria-rowindex="202"')
    expect(markup).toMatch(/data-kind="number" class="[^"]*text-end/)
    expect(markup).toContain("Rows 201–202 of 1,000")
  })

  test("paging buttons appear only with onRangeChange", () => {
    const without = html(<DataGrid label="t" columns={columns} rows={rows} total={100} />)
    expect(without).not.toContain("Next rows")
    const first = html(<DataGrid label="t" columns={columns} rows={rows} total={100} onRangeChange={noop} />)
    expect(first).toMatch(/aria-label="Previous rows"[^>]*aria-disabled="true"/)
    expect(first).not.toMatch(/aria-label="Next rows"[^>]*aria-disabled="true"/)
  })

  test("loading, empty and error", () => {
    const loading = html(<DataGrid label="t" columns={columns} rows={[]} loading />)
    expect(loading).toContain('aria-busy="true"')
    expect(loading).toContain('data-slot="data-grid-placeholder"')
    const empty = html(<DataGrid label="t" columns={columns} rows={[]} total={0} empty="Nothing here" />)
    expect(empty).toContain("Nothing here")
    expect(empty).not.toContain('data-slot="data-grid-footer"')
    const failed = html(<DataGrid label="t" columns={columns} rows={[]} error="Copy failed" onRetry={noop} />)
    expect(failed).toContain('role="alert"')
    expect(failed).not.toContain('role="grid"')
  })

  test("renders at most 500 rows", () => {
    const many: CellValue[][] = Array.from({ length: 2000 }, (_, i) => [i, "x", null, null, null])
    const markup = html(<DataGrid label="t" columns={columns} rows={many} total={2000} />)
    expect(markup.match(/data-slot="data-grid-row"/g)?.length).toBe(500)
  })

  test("duplicate column names keep one cell per column", () => {
    const twice: DataColumn[] = [
      { name: "a", type: "integer" },
      { name: "a", type: "integer" },
    ]
    const markup = html(<DataGrid label="t" columns={twice} rows={[[1, 2]]} />)
    expect(markup.match(/role="gridcell"/g)?.length).toBe(2)
    expect(markup).toContain('data-slot="data-grid-table"')
  })

  test("loading placeholders carry column indexes", () => {
    const markup = html(<DataGrid label="t" columns={columns} rows={[]} loading />)
    expect(markup).toMatch(/data-slot="data-grid-placeholder"><td role="rowheader" aria-colindex="1"/)
  })

  test("hostile cell text is escaped", () => {
    const markup = html(<DataGrid label={hostile} columns={columns} rows={rows} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

describe("ValueViewer", () => {
  test("no column shows the empty text", () => {
    expect(html(<ValueViewer />)).toContain("Select a cell to see its value.")
  })

  test("one branch per kind", () => {
    const text = columns[1] as DataColumn
    const json = columns[3] as DataColumn
    const blob = columns[4] as DataColumn
    const time = columns[2] as DataColumn
    expect(html(<ValueViewer column={text} value={null} />)).toContain('data-kind="null"')
    expect(html(<ValueViewer column={text} value="" />)).toContain("Empty string")
    const pretty = html(<ValueViewer column={json} value='{"a":[1],"b":true}' jsonView="text" />)
    expect(pretty.replace(/<\/?span[^>]*>/g, "")).toContain(
      "{\n  &quot;a&quot;: [\n    1\n  ],\n  &quot;b&quot;: true\n}",
    )
    expect(pretty).toContain('data-token="key"')
    expect(pretty).toContain('data-token="number"')
    expect(pretty).toContain('data-token="literal"')
    expect(html(<ValueViewer column={json} value="{broken" />)).toContain("Not valid JSON")
    expect(html(<ValueViewer column={time} value={0} timeZone="Asia/Tokyo" />)).toContain("1970-01-01 09:00:00")
    const hex = html(<ValueViewer column={blob} value={{ type: "blob", size: 5000, bytes: new Uint8Array(5000) }} />)
    expect(hex).toContain('data-slot="value-viewer-hex"')
    expect(hex).toContain("Showing the first 4 KB of 4.9 KB.")
    expect(html(<ValueViewer column={blob} value={{ type: "blob", size: 10 }} />)).toContain("No preview")
    const framed = html(<ValueViewer column={blob} value={{ type: "blob", size: 10 }} blobPreview={previewNode} />)
    expect(framed).toContain('data-slot="value-viewer-blob-preview"')
    expect(html(<ValueViewer column={time} value={0} />)).toContain("UNIX TIME")
  })

  test("invisible characters are revealed and lines kept", () => {
    const markup = html(<ValueViewer column={columns[1]} value={"one\ntwo‮three"} />)
    expect(markup).toContain("U+202E")
    expect(markup.match(/class="block min-h-5"/g)?.length).toBe(2)
  })

  test("too many lines are capped with a note", () => {
    const markup = html(<ValueViewer column={columns[1]} value={"x\n".repeat(6000)} maxChars={100_000} />)
    expect(markup.match(/class="block min-h-5"/g)?.length).toBe(5000)
    expect(markup).toContain("Showing the first 5,000 of 6,000 lines.")
  })

  test("bidi controls inside JSON strings are neutralised", () => {
    const markup = html(<ValueViewer column={columns[3]} value={'{"a":"x\u202Ey"}'} />)
    expect(markup).not.toContain("\u202E")
    expect(markup).toContain("x\uFFFDy")
  })

  test("long text is capped", () => {
    const markup = html(<ValueViewer column={columns[1]} value={"a".repeat(500)} maxChars={100} />)
    expect(markup).toContain("Showing the first 100 of 500 characters.")
  })

  test("hostile values are escaped", () => {
    const markup = html(
      <>
        <ValueViewer column={columns[1]} value={hostile} />
        <ValueViewer column={columns[3]} value={`{"h":"${hostile}"}`} />
        <ValueViewer column={columns[3]} value={script} />
      </>,
    )
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})

describe("DatabaseStack", () => {
  test("shows three files, collapses the rest and reports selection", () => {
    const files = ["a.db", "b.db", "c.db", "d.db", "e.db"].map((name) => ({ name, size: "1 KB" }))
    const markup = html(<DatabaseStack name="Notes" files={files} selected />)
    expect(markup).toContain('data-slot="database-stack"')
    expect(markup).toContain('aria-pressed="true"')
    expect(markup).toContain('aria-label="Notes, 5 databases"')
    expect(markup.match(/data-slot="database-stack-file"/g)?.length).toBe(2)
    expect(markup).toContain("+3 more")
    const three = html(<DatabaseStack name="Notes" files={files.slice(0, 3)} />)
    expect(three.match(/data-slot="database-stack-file"/g)?.length).toBe(3)
    expect(three).not.toContain("more")
    expect(three).toContain('aria-pressed="false"')
  })

  test("hostile names are escaped", () => {
    expect(html(<DatabaseStack name={hostile} files={[{ name: hostile }]} />)).not.toContain("<img")
  })
})

describe("FileTabs", () => {
  test("is a labelled tablist with the selected file", () => {
    const markup = html(
      <FileTabs label="Database files" files={[{ name: "main.db" }, { name: "cache.db" }]} value="cache.db">
        <p>panel</p>
      </FileTabs>,
    )
    expect(markup).toContain('role="tablist"')
    expect(markup).toContain('aria-label="Database files"')
    expect(markup.match(/role="tab"/g)?.length).toBe(2)
    expect(markup).toMatch(/aria-selected="true"[^>]*title="cache.db"|title="cache.db"[^>]*aria-selected="true"/)
    expect(markup).toContain('role="tabpanel"')
  })
})

describe("TableChips", () => {
  test("is a single-choice group of kit chips with counts and a cap", () => {
    const tables = Array.from({ length: 12 }, (_, i) => ({ name: `t${i}`, rowCount: i * 1000 }))
    const markup = html(<TableChips label="Tables" tables={tables} value="t1" limit={5} />)
    expect(markup).toContain('role="group" aria-label="Tables"')
    expect(markup.match(/aria-pressed="true"/g)?.length).toBe(1)
    expect(markup.match(/aria-pressed="false"/g)?.length).toBe(4)
    expect(markup.match(/data-slot="chip-count"/g)?.length).toBe(5)
    expect(markup.match(/data-slot="table-chip"/g)?.length).toBe(5)
    expect(markup).toContain("1,000")
    expect(markup).toContain("+7 more")
    expect(markup).toContain('aria-expanded="false"')
  })

  test("zero tables render no chips", () => {
    expect(html(<TableChips label="Tables" tables={[]} />)).not.toContain('data-slot="table-chip"')
  })
})

describe("SchemaCards", () => {
  test("lists columns, keys and indexes", () => {
    const markup = html(
      <SchemaCards
        tables={[
          {
            name: "offers",
            rowCount: 1284,
            columns: [
              { name: "id", declaredType: "INTEGER", primaryKey: true, notNull: true },
              { name: "title", declaredType: "TEXT" },
            ],
            indexes: [{ name: "idx_offers_title", columns: ["title"], unique: true }],
          },
        ]}
      />,
    )
    expect(markup).toContain('data-slot="schema-card"')
    expect(markup).toContain("1,284 rows")
    expect(markup).toContain("Primary key")
    expect(markup).toContain('title="NOT NULL"')
    expect(markup).toMatch(/<span class="sr-only">NOT NULL<\/span>/)
    expect(markup).toContain("idx_offers_title (title)")
    expect(markup).toContain("unique")
  })

  test("empty and capped", () => {
    expect(html(<SchemaCards tables={[]} />)).toContain("No tables")
    const tables = Array.from({ length: 5 }, (_, i) => ({ name: `t${i}`, columns: [] }))
    const markup = html(<SchemaCards tables={tables} limit={2} />)
    expect(markup.match(/data-slot="schema-card"/g)?.length).toBe(2)
    expect(markup).toContain("3 more tables not shown")
  })
})

describe("SqlConsole", () => {
  test("labelled input, run button and summary", () => {
    const markup = html(
      <SqlConsole defaultQuery="SELECT 1" onRun={noop} result={{ rowCount: 4, durationMs: 3 }} note="Read-only copy" />,
    )
    expect(markup).toContain('aria-label="SQL query"')
    expect(markup).toContain("SELECT 1</textarea>")
    expect(markup).toMatch(/aria-live="polite" data-slot="sql-console-status"[^>]*>4 rows in 3 ms</)
    expect(markup).toContain("Read-only copy")
    expect(markup).not.toMatch(/<button[^>]*disabled=""[^>]*>.*Run/)
  })

  test("an empty query cannot run and running is announced", () => {
    expect(html(<SqlConsole onRun={noop} />)).toMatch(/<button[^>]*disabled=""/)
    const running = html(<SqlConsole defaultQuery="SELECT 1" onRun={noop} running />)
    expect(running).toContain('aria-busy="true"')
    expect(running).toContain("Running…")
  })

  test("errors are alerts and hide the summary", () => {
    const markup = html(
      <SqlConsole defaultQuery="x" onRun={noop} error="no such table: x" result={{ rowCount: 1, durationMs: 1 }} />,
    )
    expect(markup).toContain('role="alert"')
    expect(markup).toContain("no such table: x")
    expect(markup).not.toContain("1 row in")
  })

  test("history is deduplicated and capped", () => {
    const history = Array.from({ length: 40 }, (_, i) => `SELECT ${i % 30}`)
    const markup = html(<SqlConsole onRun={noop} history={history} maxHistory={10} onHistorySelect={noop} />)
    expect(markup.match(/data-slot="sql-console-history-item"/g)?.length).toBe(10)
  })

  test("hostile queries and errors are escaped", () => {
    const markup = html(<SqlConsole defaultQuery={script} onRun={noop} error={hostile} history={[hostile]} />)
    expect(markup).not.toContain("<img")
    expect(markup).not.toContain("<script")
  })
})
