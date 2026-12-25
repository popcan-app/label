import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Cloud, HardDrive, Inbox, MessageSquare, Palette, Smartphone, Tablet, TriangleAlert } from "lucide-react"
import { fn } from "storybook/test"
import { CountBadge } from "./count-badge"
import { SourceList, SourceListGroup, SourceListItem } from "./source-list"
import { StatusDot } from "./status-dot"

const meta = {
  title: "Components/SourceList",
  component: SourceList,
  args: { label: "Sections" },
  decorators: [(Story) => <div className="w-60 rounded-xl bg-sidebar p-2">{Story()}</div>],
} satisfies Meta<typeof SourceList>

export default meta
type Story = StoryObj<typeof meta>

const badges = {
  inbox: <CountBadge count={4} label="4 waiting" />,
  busy: <StatusDot status="busy" label="Running a task" />,
  asleep: <StatusDot status="off" label="Asleep" />,
}

const icons = {
  cloud: <Cloud />,
  phone: <Smartphone />,
  tablet: <Tablet />,
  inbox: <Inbox />,
  palette: <Palette />,
  drive: <HardDrive />,
  warning: <TriangleAlert />,
  chat: <MessageSquare />,
}

export const Default: Story = {
  render: (args) => (
    <SourceList {...args}>
      <SourceListGroup>
        <SourceListItem icon={icons.inbox} label="Inbox" badge={badges.inbox} onClick={fn()} />
      </SourceListGroup>
      <SourceListGroup label="Phones">
        <SourceListItem
          icon={icons.phone}
          label="Phone 6.1″"
          description="Running a task"
          badge={badges.busy}
          selected
          onClick={fn()}
        />
        <SourceListItem
          icon={icons.tablet}
          label="Tablet 11″"
          description="Asleep"
          badge={badges.asleep}
          onClick={fn()}
        />
        <SourceListItem icon={icons.phone} label="Old phone" disabled description="Removed" />
      </SourceListGroup>
      <SourceListGroup label="Storage">
        <SourceListItem icon={icons.cloud} label="Shared folder" href="#shared" />
      </SourceListGroup>
    </SourceList>
  ),
}

const navBadges = {
  inbox: <CountBadge count={4} label="4 need you" tone="agent-soft" />,
  devices: <CountBadge count={3} label="3 devices" tone="brand" />,
  achievements: <CountBadge count={6} text="6/12" label="6 of 12 earned" tone="brand" />,
  tasks: (
    <>
      <StatusDot status="busy" label="Working" className="size-1.5" />
      <CountBadge count={5} label="5 on" tone="brand" />
    </>
  ),
}

export const Navigation: Story = {
  args: { highlightOnFocus: true },
  render: (args) => (
    <SourceList {...args}>
      <SourceListGroup>
        <SourceListItem icon={icons.inbox} label="Inbox" badge={navBadges.inbox} onClick={fn()} />
      </SourceListGroup>
      <SourceListGroup label="Phones">
        <SourceListItem icon={icons.phone} label="Devices" badge={navBadges.devices} selected onClick={fn()} />
        <SourceListItem icon={icons.tablet} label="Tasks" badge={navBadges.tasks} onClick={fn()} />
        <SourceListItem icon={icons.cloud} label="Achievements" badge={navBadges.achievements} onClick={fn()} />
      </SourceListGroup>
    </SourceList>
  ),
}

export const Sizes: Story = {
  render: (args) => (
    <SourceList {...args}>
      <SourceListGroup label="Quiet sidebar">
        <SourceListItem size="nav" icon={icons.palette} label="Wallet" selected onClick={fn()} />
        <SourceListItem size="nav" icon={icons.drive} label="Files" onClick={fn()} />
      </SourceListGroup>
      <SourceListGroup label="Settings">
        <SourceListItem size="md" iconTone="neutral" icon={icons.palette} label="Appearance" selected onClick={fn()} />
        <SourceListItem size="md" iconTone="neutral" icon={icons.drive} label="Storage" onClick={fn()} />
        <SourceListItem size="md" iconTone="danger" icon={icons.warning} label="Danger zone" onClick={fn()} />
      </SourceListGroup>
      <SourceListGroup label="Chats">
        <SourceListItem
          size="lg"
          iconTone="agent"
          icon={icons.chat}
          label="Clear the old photos"
          description="Phone 6.1″ · 2 min ago"
          selected
          onClick={fn()}
        />
        <SourceListItem
          size="lg"
          iconTone="agent"
          icon={icons.chat}
          label="Book a table for Friday"
          description="Tablet 11″ · yesterday"
          onClick={fn()}
        />
      </SourceListGroup>
    </SourceList>
  ),
}

export const Counts: Story = {
  render: (args) => (
    <SourceList {...args}>
      <SourceListGroup label="Sorted by agents">
        <SourceListItem
          size="lg"
          iconTone="ok"
          icon={icons.inbox}
          label="Receipts"
          count={12}
          countLabel="12 messages"
          onClick={fn()}
        />
        <SourceListItem
          size="lg"
          iconTone="warn"
          icon={icons.inbox}
          label="Needs a reply"
          count={0}
          countLabel="No messages"
          selected
          onClick={fn()}
        />
        <SourceListItem
          size="lg"
          iconTone="primary"
          icon={icons.inbox}
          label={text.unbroken}
          count={4821}
          onClick={fn()}
        />
      </SourceListGroup>
    </SourceList>
  ),
}

export const ManyAndLong: Story = {
  render: (args) => (
    <Narrow width={200}>
      <SourceList {...args}>
        <SourceListGroup label={text.long}>
          <SourceListItem icon={icons.phone} label={text.unbroken} description={text.long} onClick={fn()} />
          {many(20, (i) => (
            <SourceListItem key={i} icon={icons.phone} label={`Device ${i + 1}`} onClick={fn()} />
          ))}
        </SourceListGroup>
      </SourceList>
    </Narrow>
  ),
}

export const Empty: Story = {
  render: (args) => (
    <SourceList {...args}>
      <SourceListGroup label="Phones" />
    </SourceList>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SourceList {...args}>
        <SourceListGroup label="الهواتف">
          <SourceListItem icon={icons.phone} label="هاتف العمل" selected onClick={fn()} />
          <SourceListItem icon={icons.tablet} label="الجهاز اللوحي" onClick={fn()} />
        </SourceListGroup>
      </SourceList>
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SourceList {...args}>
        <SourceListGroup label="Phones">
          <SourceListItem icon={icons.phone} label="Phone 6.1″" selected onClick={fn()} />
          <SourceListItem icon={icons.tablet} label="Tablet 11″" onClick={fn()} />
        </SourceListGroup>
      </SourceList>
    </LookGrid>
  ),
}
