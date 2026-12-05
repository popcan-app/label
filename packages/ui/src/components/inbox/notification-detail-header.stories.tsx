import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot, ShieldAlert } from "lucide-react"
import { fn } from "storybook/test"
import { IconTile } from "../icon-tile"
import { AppIcon } from "../launcher/app-icon"
import { NotificationDetailHeader } from "./notification-detail-header"

const agentIcon = <IconTile icon={<Bot />} tone="agent" variant="solid" />
const approvalIcon = <IconTile icon={<ShieldAlert />} tone="agent" variant="solid" />
const appIcon = <AppIcon name="Chatterly" color="green" size="md" />

const meta = {
  title: "Components/Inbox/NotificationDetailHeader",
  component: NotificationDetailHeader,
  args: {
    title: "Are we still on for dinner tonight?",
    meta: "Chatterly · Phone 6.1″ · 14:05",
    icon: appIcon,
    onMute: fn(),
    onDone: fn(),
  },
  decorators: [(Story) => <div className="w-140 max-w-full">{Story()}</div>],
} satisfies Meta<typeof NotificationDetailHeader>

export default meta
type Story = StoryObj<typeof meta>

export const FromAnApp: Story = {}

export const FromTheAgent: Story = {
  args: { title: "Which coupon code should I use?", meta: "Built-in agent · 14:03", icon: agentIcon },
}

export const Approval: Story = {
  args: { title: "Allow a payment step?", meta: "Built-in agent · 14:12", icon: approvalIcon },
}

export const DoneOnly: Story = { args: { onMute: undefined } }

export const NoActions: Story = { args: { onMute: undefined, onDone: undefined } }

export const NoMeta: Story = { args: { meta: undefined, icon: undefined } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={280}>
      <NotificationDetailHeader {...args} title={text.unbroken} meta={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  args: {
    title: "هل ما زلنا على موعد العشاء الليلة؟",
    meta: "الهاتف · 14:05",
    muteLabel: "كتم هذا المرسل",
    doneLabel: "تم",
  },
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <NotificationDetailHeader {...args} />
    </LookGrid>
  ),
}
