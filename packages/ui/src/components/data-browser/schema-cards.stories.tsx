import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { SchemaCards, type SchemaTable } from "./schema-cards"

const tables: SchemaTable[] = [
  {
    name: "offers",
    rowCount: 1284,
    columns: [
      { name: "id", declaredType: "INTEGER", primaryKey: true, notNull: true },
      { name: "title", declaredType: "TEXT", notNull: true },
      { name: "points", declaredType: "INTEGER" },
      { name: "expires_at", declaredType: "INTEGER" },
      { name: "meta", declaredType: "TEXT" },
      { name: "banner", declaredType: "BLOB" },
    ],
    indexes: [
      { name: "idx_offers_active", columns: ["active", "expires_at"] },
      { name: "idx_offers_title", columns: ["title"], unique: true },
    ],
  },
  {
    name: "kv_store",
    rowCount: 42,
    columns: [
      { name: "key", declaredType: "TEXT", primaryKey: true, notNull: true },
      { name: "value", declaredType: "TEXT" },
    ],
    indexes: [{ name: "sqlite_autoindex_kv_store_1", columns: ["key"], unique: true }],
  },
  { name: "android_metadata", rowCount: 1, columns: [{ name: "locale", declaredType: "TEXT" }] },
]

const meta = {
  title: "Components/DataBrowser/SchemaCards",
  component: SchemaCards,
  args: { tables },
  decorators: [(Story) => <div className="w-full max-w-3xl rounded-xl bg-background p-3">{Story()}</div>],
} satisfies Meta<typeof SchemaCards>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const ManyTables: Story = {
  args: {
    tables: many(30, (i) => ({
      name: `table_${i}`,
      rowCount: i * 11,
      columns: many(i % 7, (c) => ({
        name: `column_${c}`,
        declaredType: c === 0 ? "INTEGER" : "TEXT",
        primaryKey: c === 0,
      })),
    })),
    limit: 9,
    columnLimit: 4,
  },
}

export const ZeroTables: Story = { args: { tables: [] } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <SchemaCards
        {...args}
        tables={[
          {
            name: text.unbroken,
            rowCount: 123_456_789,
            columns: [
              { name: text.unbroken, declaredType: "VARCHAR(255) COLLATE NOCASE", primaryKey: true, notNull: true },
            ],
            indexes: [{ name: text.unbroken, columns: [text.unbroken, "title"] }],
          },
        ]}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SchemaCards {...args} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SchemaCards {...args} tables={tables.slice(0, 1)} />
    </LookGrid>
  ),
}
