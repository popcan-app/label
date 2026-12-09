import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { fn } from "storybook/test"
import { ChipGroup, type ChipGroupItem } from "./chip-group"

const filters: ChipGroupItem[] = [
  { value: "all", label: "All", count: 12 },
  { value: "drafts", label: "Drafts", count: 2 },
  { value: "sent", label: "Sent", count: 10 },
]

const meta = {
  title: "Components/ChipGroup",
  component: ChipGroup,
  args: { items: filters, label: "Show", defaultValue: "all", onValueChange: fn() },
} satisfies Meta<typeof ChipGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Controlled: Story = { args: { value: "drafts" } }

export const WithoutCounts: Story = {
  args: { items: filters.map(({ value, label }) => ({ value, label })) },
}

export const Disabled: Story = {
  args: { items: [...filters, { value: "archived", label: "Archived", count: 0, disabled: true }] },
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <ChipGroup {...args} items={[{ value: "long", label: text.long, count: 999 }, ...filters]} />
    </Narrow>
  ),
}

export const Many: Story = {
  args: { items: many(14, (index) => ({ value: `f${index}`, label: `Folder ${index + 1}`, count: index })) },
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ChipGroup {...args} />
    </LookGrid>
  ),
}
