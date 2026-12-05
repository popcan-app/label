import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { MessageSquare, Phone, Play, Square, Trash2 } from "lucide-react"
import { fn } from "storybook/test"
import { ActionTile } from "./action-tile"

const phone = <Phone aria-hidden />
const trash = <Trash2 aria-hidden />
const play = <Play aria-hidden />
const square = <Square aria-hidden />
const message = <MessageSquare aria-hidden />

const meta = {
  title: "Components/Comms/ActionTile",
  component: ActionTile,
  args: { icon: phone, label: "Call", onClick: fn() },
} satisfies Meta<typeof ActionTile>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Danger: Story = { args: { icon: trash, label: "Uninstall", tone: "danger" } }

export const Disabled: Story = { args: { disabledReason: "No phone number" } }

export const DangerDisabled: Story = {
  args: {
    icon: trash,
    label: "Uninstall",
    tone: "danger",
    disabledReason: "System apps can only be disabled",
  },
}

export const Row: Story = {
  render: () => (
    <div className="flex min-w-0 flex-wrap gap-2">
      <ActionTile icon={play} label="Open" onClick={fn()} />
      <ActionTile icon={square} label="Force stop" disabledReason="Not running" />
      <ActionTile icon={message} label="Message" onClick={fn()} />
      <ActionTile icon={trash} label="Uninstall" tone="danger" onClick={fn()} />
    </div>
  ),
}

export const LongText: Story = {
  render: (args) => (
    <Narrow width={120}>
      <div className="flex min-w-0 flex-wrap gap-2">
        <ActionTile {...args} label={text.long} />
        <ActionTile {...args} label={text.unbroken} />
      </div>
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="flex gap-2">
      <ActionTile {...args} label="اتصال" />
      <ActionTile {...args} icon={trash} label="حذف" tone="danger" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <div className="flex gap-2">
        <ActionTile {...args} />
        <ActionTile {...args} icon={trash} label="Uninstall" tone="danger" />
        <ActionTile {...args} disabledReason="No phone number" />
      </div>
    </LookGrid>
  ),
}
