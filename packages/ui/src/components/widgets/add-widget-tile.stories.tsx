import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Sparkles } from "lucide-react"
import { fn } from "storybook/test"
import { AddWidgetTile } from "./add-widget-tile"

const sparkles = <Sparkles />

const meta = {
  title: "Components/Widgets/AddWidgetTile",
  component: AddWidgetTile,
  args: { onClick: fn() },
  decorators: [(Story) => <div className="grid w-44 auto-rows-42">{Story()}</div>],
} satisfies Meta<typeof AddWidgetTile>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const CustomIcon: Story = { args: { icon: sparkles, label: "Pin something" } }

export const Disabled: Story = { args: { disabled: true } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={160}>
      <div className="grid gap-2">
        <AddWidgetTile {...args} label={text.unbroken} />
        <AddWidgetTile {...args} label={text.long} />
      </div>
    </Narrow>
  ),
}

export const InAGrid: Story = {
  decorators: [(Story) => <div className="w-120">{Story()}</div>],
  render: (args) => (
    <div className="grid auto-rows-42 grid-cols-3 gap-3.5">
      <div className="rounded-3xl bg-surface shadow-tile" />
      <div className="rounded-3xl bg-surface shadow-tile" />
      <AddWidgetTile {...args} />
    </div>
  ),
}

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  args: { label: "اطلب من الوكيل أداة" },
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <AddWidgetTile {...args} />
    </LookGrid>
  ),
}
