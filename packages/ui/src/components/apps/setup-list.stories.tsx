import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bell, Copy, FileText, Globe, HardDriveDownload, ShieldCheck, Smartphone } from "lucide-react"
import { fn } from "storybook/test"
import { SetupList, type SetupItem } from "./setup-list"

const items: SetupItem[] = [
  {
    id: "internet",
    href: "#internet",
    label: "Internet",
    icon: <Globe />,
    description: "Two apps go through a VPN",
    value: "Direct",
  },
  {
    id: "backups",
    href: "#backups",
    label: "Backups",
    icon: <HardDriveDownload />,
    value: "Today",
    warning: "Save your backup key",
  },
  { id: "permissions", href: "#permissions", label: "Permissions", icon: <ShieldCheck />, value: "New apps ask you" },
  {
    id: "android",
    href: "#android",
    label: "Android",
    icon: <Smartphone />,
    description: "61 of 128 GB free",
    value: "16",
  },
  { id: "notifications", href: "#notifications", label: "Notifications", icon: <Bell />, value: "4 apps are quiet" },
  { id: "copies", href: "#copies", label: "Copies and space", icon: <Copy />, value: "2.1 GB" },
  { id: "logs", href: "#logs", label: "Logs", icon: <FileText /> },
]

const meta = {
  title: "Components/Apps/SetupList",
  component: SetupList,
  args: { title: "Setup", items },
} satisfies Meta<typeof SetupList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Open: Story = { args: { defaultOpen: true } }

export const NamedMore: Story = {
  args: { labels: { more: (count) => `${count} more: notifications, copies and logs` } },
}

export const HiddenWarning: Story = {
  args: { items: items.map((item) => (item.id === "logs" ? { ...item, warning: "Three crashes today" } : item)) },
}

export const Few: Story = { args: { items: items.slice(0, 3) } }

export const LongText: Story = {
  render: () => (
    <Narrow>
      <SetupList
        title={text.long}
        items={[
          {
            id: "long",
            label: text.long,
            icon: <Globe />,
            description: text.unbroken,
            value: text.unbroken,
            warning: text.long,
            onClick: fn(),
          },
          { id: "unbroken", label: text.unbroken, value: text.long, onClick: fn() },
        ]}
      />
    </Narrow>
  ),
}

export const LargeText: Story = {
  render: () => (
    <div data-density="large">
      <SetupList title="Setup" items={items} />
    </div>
  ),
}

export const RightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <SetupList title="Setup" items={items} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: () => (
    <LookGrid>
      <SetupList title="Setup" headingAs="h3" items={items} />
    </LookGrid>
  ),
}
