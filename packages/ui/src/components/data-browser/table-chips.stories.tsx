import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { TableChips } from "./table-chips"

const meta = {
  title: "Components/DataBrowser/TableChips",
  component: TableChips,
  args: {
    label: "Tables",
    tables: [
      { name: "offers", rowCount: 1284 },
      { name: "loyalty_card", rowCount: 1 },
      { name: "kv_store", rowCount: 42 },
      { name: "cart_items", rowCount: 3 },
      { name: "android_metadata", rowCount: 1 },
    ],
    defaultValue: "offers",
    onValueChange: fn(),
  },
  decorators: [(Story) => <div className="w-full max-w-2xl rounded-xl bg-background p-3">{Story()}</div>],
} satisfies Meta<typeof TableChips>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const WithoutCounts: Story = {
  args: { tables: [{ name: "offers" }, { name: "kv_store" }] },
}

export const ManyTables: Story = {
  args: { tables: many(80, (i) => ({ name: `table_${i}`, rowCount: i * 137 })), defaultValue: "table_0", limit: 12 },
}

export const ZeroTables: Story = { args: { tables: [], defaultValue: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={220}>
      <TableChips
        {...args}
        tables={[
          { name: text.unbroken, rowCount: 123_456_789 },
          { name: "offers", rowCount: 2 },
        ]}
        defaultValue={text.unbroken}
      />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <TableChips {...args} dir="rtl" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <TableChips {...args} />
    </LookGrid>
  ),
}
