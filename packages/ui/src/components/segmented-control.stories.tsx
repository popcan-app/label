import { LookGrid, many, Narrow, Stack, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Grid2x2, List } from "lucide-react"
import { fn } from "storybook/test"
import { Field } from "./field"
import { SegmentedControl, SegmentedControlItem } from "./segmented-control"

const meta = {
  title: "Components/SegmentedControl",
  component: SegmentedControl,
  args: { "aria-label": "View", defaultValue: "list", onValueChange: fn() },
} satisfies Meta<typeof SegmentedControl>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: (args) => (
    <SegmentedControl {...args}>
      <SegmentedControlItem value="list">List</SegmentedControlItem>
      <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
    </SegmentedControl>
  ),
}

export const WithIcons: Story = {
  render: (args) => (
    <SegmentedControl {...args}>
      <SegmentedControlItem value="list" aria-label="List">
        <List aria-hidden />
      </SegmentedControlItem>
      <SegmentedControlItem value="grid" aria-label="Grid">
        <Grid2x2 aria-hidden />
      </SegmentedControlItem>
    </SegmentedControl>
  ),
}

export const InField: Story = {
  render: ({ "aria-label": _label, ...args }) => (
    <Field label="Traffic mode" description="How the device reaches the internet.">
      <SegmentedControl {...args} defaultValue="vpn">
        <SegmentedControlItem value="direct">Direct</SegmentedControlItem>
        <SegmentedControlItem value="vpn">Through VPN</SegmentedControlItem>
        <SegmentedControlItem value="off" disabled>
          Offline
        </SegmentedControlItem>
      </SegmentedControl>
    </Field>
  ),
}

export const ManyAndLong: Story = {
  render: (args) => (
    <Stack>
      <SegmentedControl {...args} defaultValue="s0">
        {many(6, (i) => (
          <SegmentedControlItem key={i} value={`s${i}`}>{`Option ${i + 1}`}</SegmentedControlItem>
        ))}
      </SegmentedControl>
      <Narrow width={220}>
        <SegmentedControl {...args} defaultValue="a" className="w-full">
          <SegmentedControlItem value="a">{text.long}</SegmentedControlItem>
          <SegmentedControlItem value="b">{text.unbroken}</SegmentedControlItem>
        </SegmentedControl>
      </Narrow>
    </Stack>
  ),
}

export const Disabled: Story = {
  render: (args) => (
    <SegmentedControl {...args} disabled>
      <SegmentedControlItem value="list">List</SegmentedControlItem>
      <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
    </SegmentedControl>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SegmentedControl {...args} dir="rtl">
        <SegmentedControlItem value="list">قائمة</SegmentedControlItem>
        <SegmentedControlItem value="grid">شبكة</SegmentedControlItem>
      </SegmentedControl>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SegmentedControl {...args}>
        <SegmentedControlItem value="list">List</SegmentedControlItem>
        <SegmentedControlItem value="grid">Grid</SegmentedControlItem>
      </SegmentedControl>
    </LookGrid>
  ),
}

export const FourItems: Story = {
  render: (args) => (
    <SegmentedControl {...args} aria-label="Range" defaultValue="week">
      {["Day", "Week", "Month", "Year"].map((name) => (
        <SegmentedControlItem key={name} value={name.toLowerCase()}>
          {name}
        </SegmentedControlItem>
      ))}
    </SegmentedControl>
  ),
}
