import { LookGrid, many, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { DropdownMenuItem } from "../dropdown-menu"
import { LineCard } from "./line-card"

const meta = {
  title: "Components/Comms/LineCard",
  component: LineCard,
  args: {
    number: "+1 555 0101",
    label: "US number",
    provider: "Twilio",
    kind: "voice",
    accent: "primary",
    capabilities: ["SMS", "Voice"],
    cost: "$1.15 / mo",
    details: [
      { label: "Calls", value: "Rings Phone 6.1″" },
      { label: "SMS", value: "Inbox, agents read codes" },
    ],
    enabled: true,
    onEnabledChange: fn(),
    onRouting: fn(),
    onRelease: fn(),
    menuItems: <DropdownMenuItem onSelect={fn()}>Rename</DropdownMenuItem>,
  },
  decorators: [(Story, context) => (context.parameters.wide ? Story() : <div className="max-w-80">{Story()}</div>)],
} satisfies Meta<typeof LineCard>

export default meta
type Story = StoryObj<typeof meta>

function Demo() {
  const [on, setOn] = useState(true)
  return (
    <LineCard
      number="+44 7700 900456"
      label="UK number"
      provider="Telnyx"
      kind="sms"
      accent="danger"
      capabilities={["SMS"]}
      cost="$1.00 / mo"
      enabled={on}
      onEnabledChange={setOn}
    />
  )
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <Demo /> }

export const Paused: Story = { args: { enabled: false, kind: "sms", accent: "agent", label: "Sign-ups" } }

export const SipAccount: Story = {
  args: { number: "alex@sip.example", label: "Home SIP", provider: "SIP account", accent: "ok", cost: "Own server" },
}

export const Minimal: Story = {
  args: {
    capabilities: [],
    cost: undefined,
    details: [],
    onRouting: undefined,
    onRelease: undefined,
    menuItems: undefined,
  },
}

export const Disabled: Story = { args: { disabled: true } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <LineCard
        {...args}
        number={`${text.unbroken}@sip.example`}
        label={text.long}
        provider={text.long}
        capabilities={["SMS", "Voice", "MMS", "Fax"]}
        details={[{ label: "Calls", value: text.long }]}
      />
    </Narrow>
  ),
}

export const ManyLines: Story = {
  parameters: { wide: true },
  render: (args) => (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(16rem,1fr))] gap-2.5">
      {many(8, (index) => (
        <LineCard key={index} {...args} number={`+1 555 01${10 + index}`} label={`Line ${index + 1}`} />
      ))}
    </div>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <LineCard {...args} label="رقم أمريكي" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <LineCard {...args} />
    </LookGrid>
  ),
}
