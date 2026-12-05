import { LookGrid, Narrow, many, sampleCleanupItems, sampleServers, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Bot, Globe, Smartphone } from "lucide-react"
import { fn } from "storybook/test"
import { ServerCard } from "./server-card"

const pills = [
  { id: "devices", icon: <Smartphone />, label: "Devices", value: "2" },
  { id: "agents", icon: <Bot />, label: "Agents", value: "1" },
  { id: "network", icon: <Globe />, label: "Network", value: "18 Mb/s" },
]

const meta = {
  title: "Components/Home/ServerCard",
  component: ServerCard,
  args: {
    name: sampleServers.primary,
    role: "Primary",
    uptime: "21 d",
    cpu: [22, 30, 28, 41, 55, 38, 34, 46, 62, 48, 40, 37],
    cpuNow: 37,
    temperature: "54 °C",
    memory: { used: 21.8, total: 32 },
    disk: { used: 312, total: 512 },
    pills,
  },
  decorators: [(Story) => <div className="grid w-85 max-w-full">{Story()}</div>],
} satisfies Meta<typeof ServerCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const DiskWarning: Story = {
  args: {
    name: sampleServers.node,
    role: "Node",
    uptime: "4 d",
    cpuNow: 12,
    memory: { used: 7, total: 16 },
    disk: { used: 201, total: 256 },
    warning: "Disk 79% full",
    cleanupItems: sampleCleanupItems,
    onCleanUp: fn(),
    onWarningClick: fn(),
  },
}

export const CleanupOpen: Story = { args: { ...DiskWarning.args, defaultCleanupOpen: true } }

export const CleanupDone: Story = {
  args: { ...DiskWarning.args, defaultCleanupOpen: true, cleanupStatus: "done", cleanupFreedBytes: 38 * 1024 ** 3 },
}

export const CleanupFailed: Story = {
  args: { ...DiskWarning.args, defaultCleanupOpen: true, cleanupStatus: "error", cleanupError: "The disk is busy." },
}

export const Offline: Story = { args: { status: "off", cpu: [], cpuNow: 0, uptime: undefined } }

export const NoPills: Story = { args: { pills: [], role: undefined, temperature: undefined } }

export const ManyPills: Story = {
  args: { pills: many(9, (i) => ({ id: `p${i}`, icon: <Globe />, label: `Link ${i + 1}`, value: `${i * 3} Mb/s` })) },
}

export const Full: Story = { args: { memory: { used: 40, total: 32 }, disk: { used: 512, total: 512 }, cpuNow: 140 } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <ServerCard {...args} name={text.unbroken} role={text.long} warning={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  args: {
    role: "رئيسي",
    uptime: "21 ي",
    uptimeLabel: (uptime) => `يعمل منذ ${uptime}`,
    memoryLabel: "الذاكرة",
    diskLabel: "القرص",
    warning: "القرص ممتلئ بنسبة 79%",
  },
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <ServerCard {...args} />
    </LookGrid>
  ),
}
