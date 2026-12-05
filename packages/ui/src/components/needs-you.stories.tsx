import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { Box, Car, KeyRound, MessageCircle, Repeat, ShieldCheck } from "lucide-react"
import type { ReactNode } from "react"
import { fn } from "storybook/test"
import { NeedsYouCard, NeedsYouItem, type NeedsYouTone } from "./needs-you"

const carIcon = <Car />
const shieldIcon = <ShieldCheck />

const meta = {
  title: "Components/NeedsYouCard",
  component: NeedsYouCard,
  args: { tone: "warn", icon: carIcon, value: "42 min", title: "Parking, zone B", action: "Extend", onClick: fn() },
  decorators: [(Story) => <div className="w-44">{Story()}</div>],
} satisfies Meta<typeof NeedsYouCard>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

const cards: [NeedsYouTone, ReactNode, string, string, string][] = [
  ["warn", <Car key="c" />, "42 min", "Parking, zone B", "Extend"],
  ["primary", <Box key="b" />, "19:00", "Café Example, table for 2", "Show booking"],
  ["danger", <Repeat key="r" />, "Sat", "CloudNotes trial ends", "Cancel trial"],
  ["ok", <Box key="o" />, "8 days", "Return the earbuds", "Start return"],
  ["agent", <ShieldCheck key="a" />, "2", "Approvals waiting", "Open Inbox"],
  ["neutral", <Box key="n" />, "—", "Nothing urgent", "Open"],
]

export const Lane: Story = {
  decorators: [(Story) => <div className="w-full max-w-3xl">{Story()}</div>],
  render: () => (
    <ul className="grid min-w-0 auto-cols-[minmax(10.5rem,1fr)] grid-flow-col gap-2.5 overflow-x-auto pb-1">
      {cards.map(([tone, icon, value, title, action]) => (
        <li key={title} className="grid min-w-0">
          <NeedsYouCard tone={tone} icon={icon} value={value} title={title} action={action} onClick={fn()} />
        </li>
      ))}
    </ul>
  ),
}

export const NoValue: Story = { args: { value: undefined } }

export const NoAction: Story = { args: { action: undefined } }

export const Disabled: Story = { args: { disabled: true } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={180}>
      <NeedsYouCard {...args} value={text.unbroken} title={text.long} action={text.long} />
    </Narrow>
  ),
}

const items: [NeedsYouTone, ReactNode, string, string, string][] = [
  ["agent", <ShieldCheck key="s" />, "Allow a payment step?", "Built-in agent", "14:12"],
  ["primary", <KeyRound key="k" />, "Which coupon code should I use?", "Claude via MCP", "14:03"],
  ["ok", <MessageCircle key="m" />, "Mira: Are we still on for dinner tonight?", "Chatterly", "14:05"],
]

export const Items: Story = {
  decorators: [(Story) => <div className="w-80 rounded-2xl bg-agent-soft p-2">{Story()}</div>],
  render: () => (
    <ul className="grid min-w-0 gap-1">
      {items.map(([tone, icon, title, from, time]) => (
        <li key={title} className="min-w-0">
          <NeedsYouItem tone={tone} icon={icon} title={title} from={from} time={time} onClick={fn()} />
        </li>
      ))}
      <li className="min-w-0">
        <NeedsYouItem icon={shieldIcon} title={text.long} from={text.unbroken} onClick={fn()} />
      </li>
      <li className="min-w-0">
        <NeedsYouItem icon={shieldIcon} title="Disabled request" disabled />
      </li>
    </ul>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl" className="grid gap-2">
      <NeedsYouCard {...args} title="موقف السيارات" action="تمديد" />
      <NeedsYouItem icon={shieldIcon} title="السماح بخطوة الدفع؟" from="الوكيل" time="14:12" onClick={fn()} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <NeedsYouCard {...args} />
    </LookGrid>
  ),
}
