import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Tag } from "../tag"
import { KeyValueGrid, type KeyValueGridItem } from "./key-value-grid"

const walTag = <Tag size="sm">WAL</Tag>

const facts: KeyValueGridItem[] = [
  { label: "Size", value: "2.1 MB" },
  { label: "Journal", value: walTag },
  { label: "Copied", value: "Today 14:18", hint: "From the 04:00 backup" },
  { label: "User version", value: "27" },
  { label: "Path", value: "/data/data/app.example.greenleaf/databases/greenleaf.db", mono: true },
  { label: "Encoding", value: null },
]

const meta = {
  title: "Components/DataDisplay/KeyValueGrid",
  component: KeyValueGrid,
  args: { items: facts },
  decorators: [(Story) => <div className="max-w-2xl">{Story()}</div>],
} satisfies Meta<typeof KeyValueGrid>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sizes: Story = {
  render: (args) => (
    <div className="grid gap-6">
      <KeyValueGrid {...args} size="sm" />
      <KeyValueGrid {...args} size="lg" />
    </div>
  ),
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <KeyValueGrid
        {...args}
        items={[
          { label: text.long, value: text.long },
          { label: "Device", value: text.unbroken, mono: true },
        ]}
      />
    </Narrow>
  ),
}

export const ManyItems: Story = {
  args: { items: many(24, (i) => ({ id: `k${i}`, label: `Metric ${i + 1}`, value: String(i * 37) })) },
}

export const Empty: Story = {
  args: { items: [] },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <KeyValueGrid
        {...args}
        items={[
          { label: "الحجم", value: "٢٫١ م.ب" },
          { label: "المسار", value: "/data/data/app.example/databases/notes.db", mono: true },
        ]}
      />
    </div>
  ),
}

export const Rows: Story = { args: { layout: "rows" } }

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <KeyValueGrid {...args} items={facts.slice(0, 4)} size="sm" />
    </LookGrid>
  ),
}

const levels: KeyValueGridItem[] = [
  { label: "Editor", value: "writes and changes pages, can’t publish" },
  { label: "Reviewer", value: "comments on drafts and approves them" },
  { label: "Reader", value: "reads everything, changes nothing" },
]

export const Inline: Story = { args: { items: levels, layout: "inline" } }

export const InlineLongText: Story = {
  render: () => (
    <Narrow width={240}>
      <KeyValueGrid layout="inline" items={[{ label: text.unbroken, value: text.long, hint: "Hint" }]} />
    </Narrow>
  ),
}
