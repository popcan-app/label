import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { Ellipsis } from "lucide-react"
import { IconButton } from "../button"
import { Tag } from "../tag"
import { DataTable, type DataTableColumn } from "./data-table"
import { formatBytes } from "./files"
import type { SortState } from "./table"

interface FileRow {
  id: string
  name: string
  size: number
  kind: string
  active: boolean
}

const FileTable = DataTable<FileRow>

const sample: FileRow[] = [
  { id: "f1", name: "greenleaf.db", size: 2_202_009, kind: "SQLite", active: true },
  { id: "f2", name: "offers_cache.db", size: 421_888, kind: "SQLite", active: true },
  { id: "f3", name: "analytics.db", size: 98_304, kind: "SQLite", active: false },
  { id: "f4", name: "notes.json", size: 901_120, kind: "JSON", active: true },
  { id: "f5", name: "عرض خاص على الفواكه.txt", size: 1_200, kind: "Text", active: false },
  { id: "f6", name: text.unbroken, size: 40_960, kind: "Binary", active: true },
]

const activeTag = <Tag tone="ok">Active</Tag>
const idleTag = <Tag>Idle</Tag>

const columns: DataTableColumn<FileRow>[] = [
  {
    id: "name",
    header: "Name",
    sortable: true,
    mono: true,
    cell: (row) => (
      <span className="block truncate" dir="auto" title={row.name}>
        {row.name}
      </span>
    ),
  },
  { id: "kind", header: "Kind", sortable: true, cell: (row) => row.kind },
  { id: "size", header: "Size", sortable: true, align: "end", cell: (row) => formatBytes(row.size) },
  { id: "state", header: "State", cell: (row) => (row.active ? activeTag : idleTag) },
]

function sortRows(rows: readonly FileRow[], sort: SortState | null): FileRow[] {
  if (!sort) return [...rows]
  const sign = sort.direction === "asc" ? 1 : -1
  return rows.toSorted((a, b) => {
    if (sort.column === "size") return (a.size - b.size) * sign
    const key = sort.column === "kind" ? "kind" : "name"
    return a[key] < b[key] ? -sign : a[key] > b[key] ? sign : 0
  })
}

const meta = {
  title: "Components/DataDisplay/DataTable",
  component: FileTable,
  args: { label: "Database files", columns, rows: sample, getRowId: (row: FileRow) => row.id },
  decorators: [(Story) => <div className="max-w-3xl rounded-xl bg-surface p-2 shadow-card">{Story()}</div>],
} satisfies Meta<typeof FileTable>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

function InteractiveDemo() {
  const [sort, setSort] = useState<SortState | null>({ column: "name", direction: "asc" })
  const [selected, setSelected] = useState<string[]>(["f2"])
  const [page, setPage] = useState(1)
  const all = many(42, (i) => ({
    id: `row-${i}`,
    name: `backup-${String(i + 1).padStart(3, "0")}.tar`,
    size: ((i * 7919) % 50_000) * 1024,
    kind: i % 3 === 0 ? "Full" : "Incremental",
    active: i % 4 !== 0,
  }))
  const sorted = sortRows(all, sort)
  const rows = sorted.slice((page - 1) * 10, page * 10)
  return (
    <FileTable
      label="Backups"
      columns={columns}
      rows={rows}
      getRowId={(row) => row.id}
      rowLabel={(row) => `Select ${row.name}`}
      sort={sort}
      onSortChange={setSort}
      selectedIds={selected}
      onSelectedIdsChange={setSelected}
      paging={{ page, pageSize: 10, total: all.length, onPageChange: setPage }}
      className="max-h-96"
    />
  )
}

export const SortSelectAndPage: Story = {
  render: () => <InteractiveDemo />,
}

export const Selection: Story = {
  args: {
    selectedIds: ["f1", "f4"],
    onSelectedIdsChange: fn(),
    sort: { column: "size", direction: "desc" },
    onSortChange: fn(),
  },
}

const usageColumns: DataTableColumn<FileRow>[] = [
  {
    id: "name",
    header: "Database",
    cell: (row) => (
      <span className="block truncate" dir="auto" title={row.name}>
        {row.name}
      </span>
    ),
  },
  { id: "size", header: "Size", align: "end", cell: (row) => formatBytes(row.size) },
  {
    id: "actions",
    header: "Actions",
    headerHidden: true,
    align: "end",
    cell: (row) => (
      <IconButton size="sm" label={`More for ${row.name}`} onClick={fn()}>
        <Ellipsis aria-hidden />
      </IconButton>
    ),
  },
]

export const Compact: Story = { args: { density: "compact", columns: usageColumns } }

export const CompactEmpty: Story = { args: { density: "compact", columns: usageColumns, rows: [] } }

export const CompactLoading: Story = { args: { density: "compact", columns: usageColumns, loading: true } }

export const HiddenActionsHeader: Story = { args: { columns: usageColumns } }

export const Cards: Story = {
  args: { layout: "cards", selectedIds: ["f1"], onSelectedIdsChange: fn(), onSortChange: fn() },
}

export const NarrowAutoStacks: Story = {
  render: (args) => (
    <Narrow width={320}>
      <FileTable {...args} onSortChange={fn()} />
    </Narrow>
  ),
}

export const LongText: Story = {
  args: {
    rows: [
      { id: "l1", name: text.long, size: 1, kind: text.long, active: true },
      { id: "l2", name: text.unbroken, size: 9e12, kind: "Binary", active: false },
    ],
  },
}

export const Paged: Story = {
  args: { paging: { page: 2, pageSize: 6, total: 1284, onPageChange: fn() } },
}

export const Loading: Story = {
  args: { loading: true, paging: { page: 1, pageSize: 6, total: 0, onPageChange: fn() } },
}

export const Empty: Story = {
  args: { rows: [], onSelectedIdsChange: fn() },
}

export const ManyRowsStickyHeader: Story = {
  args: {
    rows: many(60, (i) => ({ id: `m${i}`, name: `file-${i}.db`, size: i * 4096, kind: "SQLite", active: i % 2 === 0 })),
    className: "max-h-80",
  },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <FileTable {...args} onSortChange={fn()} paging={{ page: 1, pageSize: 6, total: 20, onPageChange: fn() }} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <FileTable {...args} rows={sample.slice(0, 3)} layout="cards" onSortChange={fn()} />
    </LookGrid>
  ),
}
