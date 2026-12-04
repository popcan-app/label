import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Cloud, Inbox, Smartphone, Tablet } from "lucide-react"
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

const icons = { cloud: <Cloud />, phone: <Smartphone />, tablet: <Tablet />, inbox: <Inbox /> }

export const Default: Story = {
  render: (args) => (
    <SourceList {...args}>
      <SourceListGroup>
        <SourceListItem icon={icons.inbox} label="Inbox" badge={badges.inbox} onClick={fn()} />
      </SourceListGroup>
      <SourceListGroup label="Phones">
        <SourceListItem
          icon={icons.phone}
          label="Pixel-ish 6.1″"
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
          <SourceListItem icon={icons.phone} label="Pixel-ish 6.1″" selected onClick={fn()} />
          <SourceListItem icon={icons.tablet} label="Tablet 11″" onClick={fn()} />
        </SourceListGroup>
      </SourceList>
    </LookGrid>
  ),
}
