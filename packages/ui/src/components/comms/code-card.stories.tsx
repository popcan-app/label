import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { CodeCard } from "./code-card"

const meta = {
  title: "Components/Comms/CodeCard",
  component: CodeCard,
  args: {
    code: "482 113",
    source: "Greenleaf Market · mail to greenleaf.k7q2@alias.example",
    remainingSeconds: 252,
    totalSeconds: 600,
    onCopy: fn(),
  },
  decorators: [(Story) => <div className="max-w-md">{Story()}</div>],
} satisfies Meta<typeof CodeCard>

export default meta
type Story = StoryObj<typeof meta>

function Demo() {
  const [copied, setCopied] = useState(false)
  return <CodeCard code="739 204" source="SMS from Greenleaf" copied={copied} onCopy={() => setCopied(true)} />
}

export const Default: Story = {}

export const Interactive: Story = { render: () => <Demo /> }

export const NoExpiry: Story = { args: { remainingSeconds: undefined, totalSeconds: undefined } }

export const AlmostExpired: Story = { args: { remainingSeconds: 9 } }

export const Expired: Story = { args: { remainingSeconds: 0 } }

export const Copied: Story = { args: { copied: true } }

export const WithNote: Story = { args: { note: "Built-in agent used it to sign in · 14:22" } }

export const LongText: Story = {
  render: (args) => (
    <Narrow width={240}>
      <CodeCard {...args} code={text.unbroken} source={text.long} />
    </Narrow>
  ),
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <CodeCard {...args} source="رسالة من غرينليف" expiresLabel={(left) => `ينتهي خلال ${left}`} />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <CodeCard {...args} />
    </LookGrid>
  ),
}
