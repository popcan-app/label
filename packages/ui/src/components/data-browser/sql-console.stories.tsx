import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import type { CellValue, DataColumn } from "./cells"
import { DataGrid } from "./data-grid"
import { SqlConsole, type SqlResult } from "./sql-console"

const query = "SELECT id, title, points\nFROM offers\nWHERE active = 1\nORDER BY expires_at\nLIMIT 50;"

const columns: DataColumn[] = [
  { name: "id", type: "integer" },
  { name: "title", type: "text" },
  { name: "points", type: "integer" },
]

const rows: CellValue[][] = [
  [101, "Double points on dairy", 200],
  [102, "−20% on fresh bread", 0],
  [104, "Free coffee with any purchase", 80],
  [108, "Birthday bonus", 500],
]

const resultGrid = (
  <div className="h-48 overflow-hidden rounded-xl bg-surface shadow-raise">
    <DataGrid label="Query result" columns={columns} rows={rows} total={rows.length} className="h-full" />
  </div>
)

const history = [query, "SELECT count(*) FROM offers;", "SELECT key, json_extract(value, '$.expires') FROM kv_store;"]

const meta = {
  title: "Components/DataBrowser/SqlConsole",
  component: SqlConsole,
  args: {
    defaultQuery: query,
    onRun: fn(),
    onQueryChange: fn(),
    onHistorySelect: fn(),
    note: "Read-only. Runs against a copy taken at 14:18.",
    history,
  },
  decorators: [(Story) => <div className="w-full max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof SqlConsole>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithResult: Story = {
  args: { result: { rowCount: 4, durationMs: 3 }, children: resultGrid },
}

export const Running: Story = { args: { running: true } }

export const Failed: Story = {
  args: {
    error: "no such column: activ\nSELECT id FROM offers WHERE activ = 1",
    defaultQuery: "SELECT id FROM offers WHERE activ = 1",
  },
}

export const EmptyQuery: Story = { args: { defaultQuery: "", history: [] } }

export const ManyHistory: Story = {
  args: { history: many(60, (i) => `SELECT * FROM table_${i} LIMIT ${i + 1};`), maxHistory: 20 },
}

function ConsoleDemo() {
  const [result, setResult] = useState<SqlResult | undefined>(undefined)
  const [past, setPast] = useState<string[]>([])
  return (
    <SqlConsole
      defaultQuery={query}
      result={result}
      history={past}
      onRun={(next) => {
        setResult({ rowCount: rows.length, durationMs: 3 })
        setPast([next, ...past.filter((item) => item !== next)].slice(0, 20))
      }}
    >
      {result && resultGrid}
    </SqlConsole>
  )
}

export const Interactive: Story = { render: () => <ConsoleDemo /> }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <SqlConsole
        {...args}
        defaultQuery={text.long}
        error={text.unbroken}
        history={[text.unbroken, text.long]}
        note={text.long}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SqlConsole {...args} note="للقراءة فقط" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SqlConsole {...args} result={{ rowCount: 4, durationMs: 3 }} history={[]} />
    </LookGrid>
  ),
}
