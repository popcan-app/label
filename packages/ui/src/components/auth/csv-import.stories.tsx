import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { CsvImport } from "./csv-import"
import { columnHeaders, guessMapping, parseCsv, type CsvField } from "./csv"

const fields: CsvField[] = [
  { id: "name", label: "Name", required: true },
  { id: "username", label: "Username", aliases: ["login", "email"] },
  { id: "password", label: "Password", required: true },
  { id: "url", label: "Website", aliases: ["site", "address"] },
]

const sample = `name,login,password,site
Greenleaf Market,greenleaf@alias.example,example-pass-1,https://shop.example.com
Parcelo,courier-fan,example-pass-2,https://track.example.net
"Café, Example",cafe@alias.example,"with ""quotes""",https://cafe.example
Example Corp,me@example.org,example-pass-4,https://sso.example.org
Library,reader-42,example-pass-5,https://books.example
Gym,fit@alias.example,example-pass-6,https://gym.example`

const parsed = parseCsv(sample)
const mapping = guessMapping(columnHeaders(parsed.rows, parsed.columns, true, String), fields)

const meta = {
  title: "Components/Auth/CsvImport",
  component: CsvImport,
  args: {
    status: "ready",
    onFiles: fn(),
    fields,
    rows: parsed.rows,
    columns: parsed.columns,
    mapping,
    onMappingChange: fn(),
    hasHeader: true,
    onHasHeaderChange: fn(),
    fileName: "passwords-export.csv",
    onImport: fn(),
    onReset: fn(),
  },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof CsvImport>

export default meta
type Story = StoryObj<typeof meta>

export const Ready: Story = {}

export const Empty: Story = {
  args: { status: "empty", dropDescription: "Exported from another password manager, up to 5 MB" },
}

export const Parsing: Story = { args: { status: "parsing" } }

export const ParseError: Story = {
  args: { status: "error", error: "The file has a quote that never closes on line 4." },
}

export const MissingRequired: Story = { args: { mapping: ["name", "username", null, "url"] } }

export const NoHeader: Story = { args: { hasHeader: false, mapping: [] } }

export const Importing: Story = { args: { pending: true } }

export const Truncated: Story = {
  args: { totalRows: 10_000, notice: "Only the first 10,000 rows will be imported." },
}

export const NoRows: Story = { args: { rows: [["name", "login", "password", "site"]] } }

export const ManyColumns: Story = {
  args: {
    columns: 40,
    maxColumns: 12,
    mapping: [],
    rows: many(4, (row) => many(40, (column) => `r${row}c${column}`)),
  },
}

function InteractiveDemo() {
  const [map, setMap] = useState(mapping)
  const [header, setHeader] = useState(true)
  return (
    <CsvImport
      status="ready"
      onFiles={fn()}
      fields={fields}
      rows={parsed.rows}
      columns={parsed.columns}
      mapping={map}
      onMappingChange={setMap}
      hasHeader={header}
      onHasHeaderChange={setHeader}
      fileName="passwords-export.csv"
      onImport={fn()}
    />
  )
}

export const Interactive: Story = { render: () => <InteractiveDemo /> }

export const HostileAndLong: Story = {
  args: {
    fileName: text.unbroken,
    rows: [
      ["<script>alert(1)</script>", text.long, "\u202Egnp.exe", "x"],
      [text.unbroken, "<img src=x onerror=alert(1)>", "\u0000\u0007", "y"],
    ],
    columns: 4,
    mapping: [],
  },
  render: (args) => (
    <Narrow width={280}>
      <CsvImport {...args} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CsvImport {...args} importLabel="استيراد" headerLabel="الصف الأول عناوين" skipLabel="تخطي" />
    </div>
  ),
}

export const Looks: Story = {
  render: (args) => (
    <LookGrid>
      <CsvImport {...args} />
    </LookGrid>
  ),
}
