import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { MessageCircle, Package } from "lucide-react"
import { fn } from "storybook/test"
import { NotificationRow } from "./notification-row"

const icons = { chat: <MessageCircle />, parcel: <Package /> }

const actions = [
  { id: "track", label: "Track", onSelect: fn() },
  { id: "change", label: "Change delivery", onSelect: fn() },
]

const meta = {
  title: "Components/Inbox/NotificationRow",
  component: NotificationRow,
  args: {
    title: "Parcel EX-2041 arrives today",
    body: "Delivery window 16:00–18:00. Track it in the app.",
    time: "13:40",
    sender: "Parcelo",
    device: "Daily",
    app: "Parcelo",
    onSelect: fn(),
    onExpandedChange: fn(),
  },
  decorators: [(Story) => <div className="w-96 max-w-full rounded-xl bg-sidebar p-1.5">{Story()}</div>],
} satisfies Meta<typeof NotificationRow>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Unread: Story = { args: { unread: true } }

export const Selected: Story = { args: { selected: true, unread: false } }

export const Agent: Story = {
  args: {
    source: "agent",
    sender: "Built-in agent",
    app: undefined,
    title: "Allow a payment step?",
    body: "Parcelo asks for a €2.50 fee to redirect parcel EX-2041 to a locker. The agent stopped and needs your answer.",
    level: "urgent",
    levelLabel: "Needs approval",
    unread: true,
    actions: [],
  },
}

export const Levels: Story = {
  render: (args) => (
    <div className="grid gap-1">
      <NotificationRow {...args} level="info" levelLabel="Info" />
      <NotificationRow {...args} level="attention" levelLabel="Asks you" />
      <NotificationRow {...args} level="urgent" levelLabel="Needs approval" />
    </div>
  ),
}

export const LongBodyClamped: Story = {
  args: {
    body: `${text.long}. ${text.long}. ${text.long}. ${text.long}.`,
  },
}

export const LongBodyExpanded: Story = {
  args: {
    body: `${text.long}. ${text.long}. ${text.long}. ${text.long}.`,
    defaultExpanded: true,
  },
}

export const WithMenu: Story = { args: { actions, onMute: fn() } }

export const GlyphIcon: Story = { args: { app: undefined, icon: icons.chat, sender: "Chatterly", title: "Mira" } }

export const AppReply: Story = {
  args: {
    app: "Chatterly",
    sender: "Chatterly",
    device: "Pixel-ish 6.1″",
    title: "Mira",
    body: "Are we still on for dinner tonight? I booked a table for 19:00",
    level: "attention",
    levelLabel: "Reply",
    unread: true,
  },
}

export const NoBody: Story = { args: { body: undefined } }

export const LongAndUnbroken: Story = {
  render: (args) => (
    <Narrow width={240}>
      <NotificationRow
        {...args}
        title={text.long}
        sender={text.unbroken}
        body={`${text.unbroken} ${text.long}`}
        unread
      />
    </Narrow>
  ),
}

export const HostileText: Story = {
  args: {
    title: "Group: Example Book Club ‮— a group name that is much too long to fit",
    body: '<img src=x onerror="alert(1)"> <script>alert(1)</script> \u0007 bell',
    sender: "Chat",
    icon: icons.chat,
  },
}

export const Many: Story = {
  render: (args) => (
    <div className="grid max-h-96 gap-0.5 overflow-y-auto">
      {many(30, (i) => (
        <NotificationRow key={i} {...args} title={`Notification ${i + 1}`} unread={i < 3} selected={i === 4} />
      ))}
    </div>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <NotificationRow
        {...args}
        title="وصول الطرد اليوم"
        body="نافذة التسليم بين الرابعة والسادسة مساءً."
        sender="البريد"
        unread
      />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <NotificationRow {...args} unread />
      <NotificationRow {...args} selected />
    </LookGrid>
  ),
}
