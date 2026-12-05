import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import {
  Bell,
  Bot,
  HardDriveDownload,
  KeyRound,
  ListChecks,
  MessageCircle,
  ShieldCheck,
  Smartphone,
  Tablet,
} from "lucide-react"
import { fn } from "storybook/test"
import { WidgetChart } from "./widget-chart"
import { WidgetDeviceDots, WidgetIconStack, WidgetMiniBars, WidgetSummary } from "./widget-summary"
import { WidgetRing } from "./widget-tiles"

const devices = [
  { id: "pixel", label: "Pixel-ish 6.1″, online", icon: <Smartphone />, on: true },
  { id: "daily", label: "Daily, online", icon: <Smartphone />, on: true },
  { id: "tablet", label: "Tablet 11″, stopped", icon: <Tablet />, on: false },
]

const asks = [
  { id: "shield", icon: <ShieldCheck /> },
  { id: "key", icon: <KeyRound /> },
  { id: "chat", icon: <MessageCircle /> },
]

const v = {
  bot: <Bot />,
  tasks: <ListChecks />,
  bell: <Bell />,
  backup: <HardDriveDownload />,
  chart: <WidgetChart values={[2, 3, 3, 5, 4, 6, 5, 7, 6, 8, 7, 9]} label="Agent runs today" className="h-8.5 w-24" />,
  bars: <WidgetMiniBars values={[3, 5, 2, 4, 6, 1, 3, 5, 2, 4]} alert={5} label="Task runs per hour" />,
  stack: <WidgetIconStack icons={asks} />,
  ring: <WidgetRing value={100} label="All devices backed up" className="size-8" />,
}

const meta = {
  title: "Components/Widgets/WidgetSummary",
  component: WidgetSummary,
  args: {
    title: "Devices",
    icon: <Smartphone />,
    value: "2",
    caption: "of 3 running",
    accent: "ok",
    tone: "tint",
    onClick: fn(),
    visual: <WidgetDeviceDots devices={devices} />,
  },
  decorators: [(Story) => <div className="w-44 max-w-full">{Story()}</div>],
} satisfies Meta<typeof WidgetSummary>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Row: Story = {
  decorators: [
    (Story) => (
      <div className="grid w-full max-w-5xl grid-cols-[repeat(auto-fit,minmax(10rem,1fr))] gap-3.5">{Story()}</div>
    ),
  ],
  render: (args) => (
    <>
      <WidgetSummary {...args} />
      <WidgetSummary
        title="Agents"
        icon={v.bot}
        value="2"
        caption="working now"
        accent="agent"
        tone="solid"
        visual={v.chart}
      />
      <WidgetSummary
        title="Tasks today"
        icon={v.tasks}
        value="14"
        caption="1 failed"
        captionTone="danger"
        visual={v.bars}
      />
      <WidgetSummary
        title="Inbox"
        icon={v.bell}
        value="3"
        caption="need you"
        accent="warn"
        tone="tint"
        visual={v.stack}
      />
      <WidgetSummary
        title="Backups"
        icon={v.backup}
        value="04:00"
        caption="all devices ok"
        accent="ok"
        visual={v.ring}
      />
    </>
  ),
}

export const Disabled: Story = { args: { disabled: true } }

export const NoVisual: Story = { args: { visual: undefined, caption: undefined } }

export const ZeroBars: Story = {
  args: { visual: <WidgetMiniBars values={[]} label="No runs" />, value: "0", caption: "no runs" },
}

export const LongText: Story = {
  decorators: [(Story) => <Narrow width={170}>{Story()}</Narrow>],
  args: { title: text.long, value: text.unbroken, caption: text.long },
}

export const RightToLeft: Story = {
  decorators: [(Story) => <div dir="rtl">{Story()}</div>],
  args: { title: "الأجهزة", caption: "من 3 تعمل" },
}

export const AllLooks: Story = {
  decorators: [(Story) => <LookGrid>{Story()}</LookGrid>],
  render: (args) => (
    <div className="grid grid-cols-2 gap-2">
      <WidgetSummary {...args} />
      <WidgetSummary {...args} accent="agent" tone="solid" />
    </div>
  ),
}
