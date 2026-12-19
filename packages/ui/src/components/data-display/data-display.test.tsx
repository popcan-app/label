import { describe, expect, test } from "bun:test"
import type { ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { CodeBlock } from "./code-block"
import { CodeHighlight } from "./code-highlight"
import { CopyField } from "./copy-field"
import { DataTable, type DataTableColumn } from "./data-table"
import { diffLines } from "./diff"
import { DiffView } from "./diff-view"
import { DropZone } from "./drop-zone"
import { HeadersViewer } from "./headers-viewer"
import { JsonViewer } from "./json-viewer"
import { KeyValueGrid } from "./key-value-grid"

const html = (node: ReactNode) => renderToStaticMarkup(node)
const noop = () => {}
const hostile = "<img src=x onerror=alert(1)><script>alert(1)</script>"

function expectEscaped(markup: string) {
  expect(markup).not.toContain("<img")
  expect(markup).not.toContain("<script")
  expect(markup).toContain("&lt;img")
}

interface Row {
  id: string
  name: string
  size: number
}

const rows: Row[] = [
  { id: "r1", name: "greenleaf.db", size: 2048 },
  { id: "r2", name: hostile, size: 10 },
]

const columns: DataTableColumn<Row>[] = [
  { id: "name", header: "Name", cell: (row) => row.name, sortable: true },
  { id: "size", header: "Size", cell: (row) => row.size, align: "end", sortable: true },
  { id: "note", header: "Note", cell: () => "—" },
]

const getId = (row: Row) => row.id

describe("DataTable", () => {
  test("wires sort state to aria-sort and header buttons", () => {
    const markup = html(
      <DataTable
        label="Files"
        columns={columns}
        rows={rows}
        getRowId={getId}
        sort={{ column: "size", direction: "desc" }}
        onSortChange={noop}
      />,
    )
    expect(markup).toContain('data-slot="data-table"')
    expect(markup).toContain('aria-label="Files"')
    expect(markup).toContain('aria-sort="none"')
    expect(markup).toContain('aria-sort="descending"')
    expect(markup.match(/data-slot="data-table-sort"/g)?.length).toBe(2)
    expect(markup).toContain('data-sortable="false"')
    expectEscaped(markup)
  })

  test("has no sort buttons without onSortChange", () => {
    const markup = html(<DataTable label="Files" columns={columns} rows={rows} getRowId={getId} />)
    expect(markup).not.toContain("data-table-sort")
    expect(markup).not.toContain("aria-sort")
    expect(markup).not.toContain('role="checkbox"')
  })

  test("selection shows an indeterminate select-all and checked rows", () => {
    const markup = html(
      <DataTable
        label="Files"
        columns={columns}
        rows={rows}
        getRowId={getId}
        selectedIds={["r1"]}
        onSelectedIdsChange={noop}
        rowLabel={(row) => `Select ${row.name}`}
      />,
    )
    expect(markup).toContain('aria-label="Select all rows"')
    expect(markup).toContain('aria-checked="mixed"')
    expect(markup).toContain('aria-label="Select greenleaf.db"')
    expect(markup).toContain('data-state="selected"')
    expect(markup.match(/role="checkbox"/g)?.length).toBe(3)
  })

  test("all selected checks select-all", () => {
    const markup = html(
      <DataTable
        label="Files"
        columns={columns}
        rows={rows}
        getRowId={getId}
        selectedIds={["r1", "r2"]}
        onSelectedIdsChange={noop}
      />,
    )
    expect(markup.match(/aria-checked="true"/g)?.length).toBe(3)
  })

  test("cells carry labels for the stacked layout", () => {
    const markup = html(<DataTable label="Files" columns={columns} rows={rows} getRowId={getId} layout="cards" />)
    expect(markup).toContain('data-layout="cards"')
    expect(markup).toContain('data-label="Name"')
    expect(markup).toContain("before:content-[attr(data-label)]")
  })

  test("paging shows the range and disables the first previous button", () => {
    const markup = html(
      <DataTable
        label="Files"
        columns={columns}
        rows={rows}
        getRowId={getId}
        paging={{ page: 1, pageSize: 2, total: 1284, onPageChange: noop }}
      />,
    )
    expect(markup).toContain("1–2 of 1,284")
    expect(markup).toMatch(/<button[^>]*disabled=""[^>]*aria-label="Previous page"/)
    expect(markup).not.toMatch(/<button[^>]*disabled=""[^>]*aria-label="Next page"/)
  })

  test("compact density puts dividers between rows only", () => {
    const markup = html(<DataTable label="Files" columns={columns} rows={rows} getRowId={getId} density="compact" />)
    expect(markup).toContain('data-density="compact"')
    expect(markup).toContain("text-body")
    const cells = [...markup.matchAll(/<td class="([^"]*)"/g)].map((match) => match[1] ?? "")
    expect(cells.slice(0, 3).every((cls) => !/\bborder-[tb]\b/.test(cls))).toBe(true)
    expect(cells.slice(3).every((cls) => /\bborder-t\b/.test(cls) && !/\bborder-b\b/.test(cls))).toBe(true)
  })

  test("regular density uses the 30px header and 32px rows", () => {
    const markup = html(<DataTable label="Files" columns={columns} rows={rows} getRowId={getId} />)
    expect(markup).toContain('data-density="regular"')
    const header = markup.match(/<th scope="col"[^>]*class="([^"]*)"/)?.[1]?.split(" ") ?? []
    expect(header).toEqual(expect.arrayContaining(["h-7.5", "text-label", "font-semibold", "border-b"]))
    const cell = markup.match(/<td[^>]*class="([^"]*)"/)?.[1]?.split(" ") ?? []
    expect(cell).toEqual(expect.arrayContaining(["h-8", "border-b"]))
  })

  test("a hidden header stays readable to screen readers and never sorts", () => {
    const actions: DataTableColumn<Row>[] = [
      ...columns,
      { id: "actions", header: "Actions", headerHidden: true, sortable: true, cell: () => "…" },
    ]
    const markup = html(
      <DataTable label="Files" columns={actions} rows={rows} getRowId={getId} layout="cards" onSortChange={noop} />,
    )
    expect(markup).toContain('<span class="sr-only">Actions</span>')
    expect(markup.match(/data-slot="data-table-sort"/g)?.length).toBe(2)
    expect(markup).not.toContain('data-label="Actions"')
  })

  test("empty and loading states", () => {
    const empty = html(<DataTable label="Files" columns={columns} rows={[]} getRowId={getId} />)
    expect(empty).toContain('data-slot="data-table-empty"')
    expect(empty).toContain('colSpan="3"')
    expect(empty).toContain("No rows")
    const loading = html(<DataTable label="Files" columns={columns} rows={rows} getRowId={getId} loading />)
    expect(loading).toContain('aria-busy="true"')
    expect(loading).toContain('data-slot="skeleton"')
    expect(loading).not.toContain("greenleaf.db")
  })
})

describe("KeyValueGrid", () => {
  test("rows keep one name and value per line", () => {
    const markup = html(
      <KeyValueGrid
        layout="rows"
        items={[
          { label: "Seller", value: "" },
          { label: "Sum", value: hostile },
        ]}
      />,
    )
    expect(markup).toContain('data-layout="rows"')
    expect(markup.match(/<dt/g)).toHaveLength(2)
    expectEscaped(markup)
  })

  test("renders a description list with a dash for blank values", () => {
    const markup = html(
      <KeyValueGrid
        items={[
          { label: "Size", value: "2.1 MB" },
          { label: "Journal", value: "" },
          { label: hostile, value: hostile, mono: true },
        ]}
      />,
    )
    expect(markup).toContain('<dl data-slot="key-value-grid"')
    expect(markup.match(/<dt/g)?.length).toBe(3)
    expect(markup).toContain("—")
    expectEscaped(markup)
  })
})

describe("CodeBlock", () => {
  test("renders lines, numbers and a copy button", () => {
    const markup = html(<CodeBlock code={"SELECT 1;\nSELECT 2;\n"} language="sql" lineNumbers onCopy={noop} />)
    expect(markup).toContain('data-slot="code-block"')
    expect(markup.match(/data-slot="code-line"/g)?.length).toBe(2)
    expect(markup).toContain('aria-label="Copy"')
    expect(markup).toContain(">sql<")
    expect(markup).toContain('role="region"')
  })

  test("shows the copied state and announces it", () => {
    const markup = html(<CodeBlock code="x" onCopy={noop} copied />)
    expect(markup).toContain('aria-label="Copied"')
    expect(markup).toContain('data-state="copied"')
    expect(markup).toMatch(/role="status"[^>]*>Copied</)
  })

  test("tabs for several snippets", () => {
    const markup = html(
      <CodeBlock
        label="Install"
        snippets={[
          { id: "sh", label: "Shell", code: "echo hi" },
          { id: "ps", label: "PowerShell", code: "Write-Host hi" },
        ]}
      />,
    )
    expect(markup).toContain('role="tablist"')
    expect(markup.match(/role="tab"/g)?.length).toBe(2)
    expect(markup).toContain('aria-selected="true"')
  })

  test("caps lines and reveals invisible characters", () => {
    const markup = html(<CodeBlock code={`a‮b\n${hostile}\nc\nd`} maxLines={2} />)
    expect(markup.match(/data-slot="code-line"/g)?.length).toBe(2)
    expect(markup).toContain("2 more lines")
    expect(markup).toContain("U+202E")
    expect(markup).not.toContain("‮")
    expectEscaped(markup)
  })

  test("highlights known languages and keeps unknown ones plain", () => {
    const ts = html(<CodeBlock code={'const a = "x"'} language="ts" />)
    expect(ts).toContain('<span data-tone="keyword" class="text-agent">const</span>')
    expect(ts).toContain('<span data-tone="string" class="text-ok">&quot;x&quot;</span>')
    expect(html(<CodeBlock code="const a" language="ps1" />)).not.toMatch(/<span data-tone=/)
  })

  test("highlighted code still escapes and reveals invisibles", () => {
    const markup = html(<CodeBlock code={`const s = "a‮b" // ${hostile}`} language="ts" />)
    expect(markup).toContain("U+202E")
    expect(markup).not.toContain("‮")
    expectEscaped(markup)
  })
})

describe("CodeHighlight", () => {
  test("draws inline code with tones and plain fallback", () => {
    expect(html(<CodeHighlight code="select 1" language="sql" />)).toContain('data-language="sql"')
    const plain = html(<CodeHighlight code={hostile} language="nope" />)
    expect(plain).not.toContain("data-language")
    expectEscaped(plain)
  })
})

describe("CopyField", () => {
  test("shows the value read-only with a copy button", () => {
    const markup = html(<CopyField label="Device id" value="device-7f3a" onCopy={noop} />)
    expect(markup).toContain("readOnly")
    expect(markup).toContain('value="device-7f3a"')
    expect(markup).toContain('aria-label="Device id"')
    expect(markup).toContain('aria-label="Copy"')
  })

  test("masked values never reach the markup", () => {
    const markup = html(<CopyField label="Token" value="secret-value-1234" masked visibleChars={4} onCopy={noop} />)
    expect(markup).not.toContain("secret-value")
    expect(markup).toContain("1234")
    expect(markup).toContain('data-state="masked"')
    expect(markup).toContain('aria-label="Show"')
  })

  test("revealed shows the value", () => {
    const markup = html(<CopyField label="Token" value="secret-value-1234" masked revealed />)
    expect(markup).toContain('value="secret-value-1234"')
    expect(markup).toContain('aria-label="Hide"')
  })
})

describe("DiffView", () => {
  test("marks lines with signs, ins and del", () => {
    const markup = html(<DiffView label="Config changes" lines={diffLines("a\nb", "a\nc").lines} />)
    expect(markup).toContain('data-kind="context"')
    expect(markup).toMatch(/<del[^>]*><span class="sr-only">Removed: <\/span>b<\/del>/)
    expect(markup).toMatch(/<ins[^>]*><span class="sr-only">Added: <\/span>c<\/ins>/)
    expect(markup).toContain(">−<")
    expect(markup).toContain(">+<")
    expect(markup).toContain("+1")
  })

  test("empty and capped", () => {
    expect(html(<DiffView label="Changes" lines={[]} />)).toContain("No changes")
    const many = diffLines("", Array.from({ length: 10 }, (_, i) => `l${i}`).join("\n")).lines
    const markup = html(<DiffView label="Changes" lines={many} maxLines={3} />)
    expect(markup.match(/data-slot="diff-line"/g)?.length).toBe(3)
    expect(markup).toContain("7 more lines")
  })

  test("hostile lines are escaped", () => {
    expectEscaped(html(<DiffView label="Changes" lines={diffLines("", hostile).lines} />))
  })

  test("clips giant lines and reveals bidi controls", () => {
    const giant = `‮${"x".repeat(50_000)}`
    const markup = html(<DiffView label="Changes" lines={[{ kind: "add", text: giant }]} maxLineLength={100} />)
    expect(markup).toContain('data-slot="diff-clipped"')
    expect(markup).toContain("U+202E")
    expect(markup).not.toContain("‮")
    expect(markup).not.toContain("x".repeat(100))
    expect(markup).toContain("x".repeat(99))
  })

  test("marks the changed words of a changed line", () => {
    const markup = html(<DiffView label="Changes" lines={diffLines("let a = 1\n", "let a = 2\n").lines} />)
    expect(markup).toMatch(/<mark data-slot="diff-word"[^>]*>1<\/mark>/)
    expect(markup).toMatch(/<mark data-slot="diff-word"[^>]*>2<\/mark>/)
    expect(
      html(<DiffView label="Changes" lines={diffLines("let a = 1\n", "let a = 2\n").lines} words={false} />),
    ).not.toContain("<mark")
  })

  test("split mode puts old and new side by side and offers the layout switch", () => {
    const lines = diffLines("keep\nold\n", "keep\nnew\nmore\n").lines
    const markup = html(<DiffView label="Changes" lines={lines} mode="split" onModeChange={noop} />)
    expect(markup).toContain('data-mode="split"')
    expect(markup.match(/data-slot="diff-row"/g)?.length).toBe(3)
    expect(markup).toContain('data-kind="none"')
    expect(markup).toContain('aria-label="Layout"')
    expect(markup).toContain("Side by side")
    expect(html(<DiffView label="Changes" lines={lines} />)).not.toContain('aria-label="Layout"')
  })
})

describe("JsonViewer", () => {
  test("expands to the default depth with disclosure buttons", () => {
    const markup = html(<JsonViewer label="Cell value" value={{ tier: "gold", tags: ["a", "b"], limit: 1 }} />)
    expect(markup).toContain('data-slot="json-viewer"')
    expect(markup).toContain('aria-label="Cell value"')
    expect(markup).toContain('aria-expanded="true"')
    expect(markup).toContain('aria-expanded="false"')
    expect(markup).toContain("&quot;gold&quot;")
  })

  test("pages children with show more", () => {
    const markup = html(<JsonViewer label="List" value={Array.from({ length: 30 }, (_, i) => i)} pageSize={10} />)
    expect(markup.match(/data-slot="json-viewer-value"/g)?.length).toBe(10)
    expect(markup).toContain("Show 20 more")
  })

  test("escapes hostile keys and strings", () => {
    expectEscaped(html(<JsonViewer label="x" value={{ [hostile]: hostile }} />))
  })
})

describe("HeadersViewer", () => {
  const headers = [
    { name: "content-type", value: "text/html" },
    { name: "Authorization", value: "Bearer abc" },
    { name: "accept", value: hostile },
  ]

  test("sorts, hides sensitive values and escapes", () => {
    const markup = html(<HeadersViewer headers={headers} />)
    expect(markup.indexOf("accept")).toBeLessThan(markup.indexOf("Authorization"))
    expect(markup.indexOf("Authorization")).toBeLessThan(markup.indexOf("content-type"))
    expect(markup).not.toContain("Bearer abc")
    expect(markup).toContain("Hidden")
    expectEscaped(markup)
  })

  test("reveal, cap and empty", () => {
    expect(html(<HeadersViewer headers={headers} revealSensitive />)).toContain("Bearer abc")
    expect(html(<HeadersViewer headers={headers} maxItems={1} />)).toContain("2 more headers")
    expect(html(<HeadersViewer headers={[]} />)).toContain("No headers")
  })
})

describe("DropZone", () => {
  test("has a labelled file button and a hidden input", () => {
    const markup = html(<DropZone onFiles={noop} accept=".conf" description="WireGuard .conf, up to 64 KB" />)
    expect(markup).toContain('data-slot="drop-zone"')
    expect(markup).toContain("Choose files")
    expect(markup).toContain('type="file"')
    expect(markup).toContain('accept=".conf"')
    expect(markup).toMatch(/aria-describedby="[^"]+"/)
  })

  test("renders each item state", () => {
    const markup = html(
      <DropZone
        onFiles={noop}
        onRemove={noop}
        onRetry={noop}
        items={[
          { id: "1", name: "a.conf", size: 2048, status: "uploading", progress: 0.4 },
          { id: "2", name: "b.conf", status: "done" },
          { id: "3", name: hostile, status: "error", error: "Larger than 64 KB" },
          { id: "4", name: "d.conf", status: "queued" },
        ]}
      />,
    )
    expect(markup).toContain('role="progressbar"')
    expect(markup).toContain('aria-valuetext="40%"')
    expect(markup).toContain("2 KB")
    expect(markup).toContain("Done")
    expect(markup).toContain("Waiting")
    expect(markup).toContain("Failed")
    expect(markup).toContain("Larger than 64 KB")
    expect(markup).toContain('aria-label="Retry ')
    expect(markup.match(/aria-label="Remove /g)?.length).toBe(4)
    expectEscaped(markup)
  })

  test("disabled disables the button and input, and items are capped", () => {
    const items = Array.from({ length: 5 }, (_, i) => ({ id: String(i), name: `f${i}`, status: "done" as const }))
    const markup = html(<DropZone onFiles={noop} disabled items={items} maxItems={2} />)
    expect(markup).toContain('data-disabled="true"')
    expect(markup.match(/disabled=""/g)?.length).toBe(2)
    expect(markup.match(/data-slot="drop-zone-item"/g)?.length).toBe(2)
    expect(markup).toContain("3 more files")
  })
})
