import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { DropdownMenuItem } from "../dropdown-menu"
import { AliasCard } from "./alias-card"

const meta = {
  title: "Components/Comms/AliasCard",
  component: AliasCard,
  args: {
    address: "greenleaf.k7q2@alias.example",
    purpose: "For Greenleaf Market",
    detail: "made Nov 28 by the built-in agent",
    mails: 41,
    last: "14:22",
    enabled: true,
    onEnabledChange: fn(),
    onCopy: fn(),
    onRemove: fn(),
    menuItems: <DropdownMenuItem onSelect={fn()}>Show mail</DropdownMenuItem>,
  },
  decorators: [(Story) => <div className="max-w-2xl rounded-lg border border-border bg-surface">{Story()}</div>],
} satisfies Meta<typeof AliasCard>

export default meta
type Story = StoryObj<typeof meta>

function Demo() {
  const [on, setOn] = useState(true)
  const [copied, setCopied] = useState(false)
  return (
    <AliasCard
      address="parcelo.mm31@alias.example"
      purpose="For Parcelo"
      mails={1}
      enabled={on}
      onEnabledChange={setOn}
      copied={copied}
      onCopy={() => setCopied(true)}
    />
  )
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <Demo /> }

export const Off: Story = { args: { enabled: false, mails: 0, last: "—" } }

export const Leaked: Story = { args: { warning: "3 unexpected senders" } }

export const Copied: Story = { args: { copied: true } }

export const Disabled: Story = { args: { disabled: true } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={260}>
      <AliasCard {...args} address={`${text.unbroken}@alias.example`} purpose={text.long} warning={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <AliasCard {...args} purpose="لمتجر غرينليف" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <AliasCard {...args} />
    </LookGrid>
  ),
}
