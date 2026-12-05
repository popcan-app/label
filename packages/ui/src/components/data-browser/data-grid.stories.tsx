import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import type { CellValue, DataColumn } from "./cells"
import { DataGrid } from "./data-grid"
import type { GridCell, RowRange } from "./grid-nav"

const columns: DataColumn[] = [
  { name: "id", type: "integer", declaredType: "INTEGER", primaryKey: true, notNull: true },
  { name: "title", type: "text", declaredType: "TEXT", notNull: true },
  { name: "points", type: "integer", declaredType: "INTEGER" },
  { name: "expires_at", type: "time", declaredType: "INTEGER" },
  { name: "active", type: "bool", declaredType: "INTEGER", width: 72 },
  { name: "meta", type: "json", declaredType: "TEXT" },
  { name: "banner", type: "blob", declaredType: "BLOB" },
]

const rows: CellValue[][] = [
  [
    101,
    "Double points on dairy",
    200,
    1765065600,
    1,
    '{"tier":"gold","tags":["dairy","weekly"],"limit":1}',
    { type: "blob", size: 2458, mime: "image/png" },
  ],
  [
    102,
    "−20% on fresh bread",
    0,
    1765152000,
    1,
    '{"tier":"any","coupon":"BREAD20"}',
    { type: "blob", size: 1946, mime: "image/png" },
  ],
  [103, "عرض خاص على الفواكه", 150, 1765238400, 0, null, null],
  [
    104,
    text.unbroken,
    50,
    1765324800,
    1,
    `{"source":"push","campaign":"${text.unbroken}"}`,
    { type: "blob", size: 880, mime: "image/webp" },
  ],
  [
    105,
    text.long,
    80,
    null,
    1,
    '{"tier":"silver","stores":[12,40,77]}',
    { type: "blob", size: 3174, mime: "image/png" },
  ],
  [106, "Weekend barbecue bundle", 300, 1765411200, 0, '{"bundle":["sausages","buns","sauce"]}', null],
  [107, "", 0, null, 0, "{}", null],
  [108, "Birthday bonus", 500, 1765497600, 1, '{"once":true}', { type: "blob", size: 12288, mime: "image/jpeg" }],
]

const meta = {
  title: "Components/DataBrowser/DataGrid",
  component: DataGrid,
  args: {
    label: "offers rows",
    columns,
    rows,
    total: rows.length,
    timeZone: "UTC",
    onActiveCellChange: fn(),
  },
  decorators: [(Story) => <div className="h-96 w-full max-w-4xl overflow-hidden rounded-xl bg-surface">{Story()}</div>],
} satisfies Meta<typeof DataGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const OtherTimeZone: Story = { args: { timeZone: "Asia/Tokyo" } }

const total = 12_840

function makeRow(index: number): CellValue[] {
  return [
    index + 1,
    `Offer ${index + 1}`,
    (index * 37) % 500,
    1765065600 + index * 3600,
    index % 2,
    index % 5 === 0 ? null : `{"n":${index}}`,
    index % 3 === 0 ? { type: "blob", size: 1024 + index } : null,
  ]
}

function WindowedDemo() {
  const [range, setRange] = useState<RowRange>({ start: 0, end: 50 })
  const [cell, setCell] = useState<GridCell>({ row: 0, col: 1 })
  const slice = many(range.end - range.start, (i) => makeRow(range.start + i))
  return (
    <DataGrid
      label="offers rows"
      columns={columns}
      rows={slice}
      offset={range.start}
      total={total}
      pageSize={50}
      onRangeChange={setRange}
      activeCell={cell}
      onActiveCellChange={setCell}
      timeZone="Europe/Berlin"
      className="h-full"
    />
  )
}

export const Windowed: Story = { render: () => <WindowedDemo /> }

function ResizeCopyDemo() {
  const [widths, setWidths] = useState<readonly number[]>([])
  const [copied, setCopied] = useState<string | null>(null)
  const [cell, setCell] = useState<GridCell>({ row: 0, col: 1 })
  return (
    <DataGrid
      label="offers rows"
      columns={columns}
      rows={rows}
      total={rows.length}
      timeZone="UTC"
      className="h-full"
      resizable
      columnWidths={widths}
      onColumnWidthsChange={setWidths}
      minColumnWidth={56}
      maxColumnWidth={480}
      resizeLabel={(column) => `Resize ${column.name}`}
      activeCell={cell}
      onActiveCellChange={(next) => {
        setCell(next)
        setCopied(null)
      }}
      onCopyCell={(value) => setCopied(value)}
      copied={copied !== null}
      copyLabel="Copy cell"
      copiedLabel="Copied"
    />
  )
}

export const ResizeAndCopy: Story = { render: () => <ResizeCopyDemo /> }

export const FixedWidths: Story = {
  args: {
    resizable: true,
    columnWidths: [64, 320, 72, 140, 56, 400, 96],
    onColumnWidthsChange: fn(),
    onCopyCell: fn(),
  },
}

export const Copied: Story = { args: { onCopyCell: fn(), copied: true } }

export const Loading: Story = { args: { rows: [], total: undefined, loading: true } }

export const Empty: Story = { args: { rows: [], total: 0, empty: "This table has no rows" } }

export const Failed: Story = {
  args: { rows: [], error: "The copy of greenleaf.db could not be opened.", onRetry: fn() },
}

export const ZeroColumns: Story = { args: { columns: [], rows: [[], []], total: 2 } }

export const NarrowFrame: Story = {
  render: (args) => (
    <Narrow width={260}>
      <div className="h-72">
        <DataGrid {...args} className="h-full" />
      </div>
    </Narrow>
  ),
}

export const StoredValues: Story = {
  args: { values: "stored" },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="h-full">
      <DataGrid {...args} resizable onCopyCell={fn()} className="h-full" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="h-56">
        <DataGrid {...args} rows={rows.slice(0, 4)} total={4} className="h-full" />
      </div>
    </LookGrid>
  ),
}
