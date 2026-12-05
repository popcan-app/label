import { LookGrid, Narrow, text } from "@popcan/storybook-kit"
import type { Meta, StoryObj } from "@storybook/react-vite"
import { useState } from "react"
import { fn } from "storybook/test"
import { SecretValue } from "./secret-value"

const meta = {
  title: "Components/Vault/SecretValue",
  component: SecretValue,
  args: { label: "Password", value: "correct-horse-example", onCopy: fn(), onRevealedChange: fn() },
  decorators: [(Story) => <div className="max-w-sm">{Story()}</div>],
} satisfies Meta<typeof SecretValue>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Revealed: Story = { args: { defaultRevealed: true } }

export const Copied: Story = { args: { copied: true } }

export const NotRevealable: Story = { args: { revealable: false } }

export const PlainText: Story = {
  args: { label: "Home address", value: "221B Example Street, Testville", mono: false, defaultRevealed: true },
}

export const Disabled: Story = { args: { disabled: true } }

export const AlignedEnd: Story = { args: { align: "end" } }

export const Empty: Story = { args: { value: "", defaultRevealed: true } }

function SecretDemo() {
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState(false)
  return (
    <SecretValue
      label="API key"
      value="wx_test_4f8a2c9e1b7d"
      revealed={revealed}
      onRevealedChange={setRevealed}
      copied={copied}
      onCopy={() => setCopied(true)}
    />
  )
}

export const Interactive: Story = { render: () => <SecretDemo /> }

export const LongAndUnbroken: Story = {
  render: (args) => (
    <Narrow width={200}>
      <SecretValue {...args} value={text.unbroken} defaultRevealed />
      <SecretValue {...args} value={text.long} mono={false} defaultRevealed />
      <SecretValue {...args} value={text.unbroken} />
    </Narrow>
  ),
}

export const HostileValue: Story = {
  args: { value: "<img src=x onerror=alert(1)>‮example", defaultRevealed: true },
}

export const RightToLeft: Story = {
  render: (args) => (
    <div dir="rtl">
      <SecretValue {...args} label="كلمة المرور" revealLabel="إظهار" hideLabel="إخفاء" copyLabel="نسخ" />
    </div>
  ),
}

export const AllLooks: Story = {
  render: (args) => (
    <LookGrid>
      <SecretValue {...args} />
      <SecretValue {...args} defaultRevealed />
    </LookGrid>
  ),
}
